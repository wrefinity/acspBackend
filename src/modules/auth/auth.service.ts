import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import User, { UserRole, UserStatus } from '../../models/User';
import { EMAIL_PASS, EMAIL_USER, JWT_SECRET, REFRESH_TOKEN_SECRET } from '../../secrets';
import {
  verificationEmailTemplate,
  resendVerificationEmailTemplate,
  passwordResetEmailTemplate,
} from '../../utils/emailTemplates';

export const hashToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const issueTokens = (userId: string) => {
  const accessToken = jwt.sign(
    { user: { id: userId } },
    JWT_SECRET || 'fallback_secret_key',
    { expiresIn: '15m' }
  );
  const refreshToken = jwt.sign(
    { user: { id: userId } },
    REFRESH_TOKEN_SECRET,
    { expiresIn: '7d' }
  );
  return { accessToken, refreshToken };
};

export const userShape = (user: any) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
  profile: user.profile,
  preferences: user.preferences,
});

const createTransporter = () =>
  nodemailer.createTransport({ service: 'gmail', auth: { user: EMAIL_USER, pass: EMAIL_PASS } });

export const sendVerificationEmail = async (email: string, name: string, otp: string) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: EMAIL_USER || 'noreply@acsp.org',
    to: email,
    subject: 'Your ACSP Email Verification Code',
    html: verificationEmailTemplate(name, otp),
  });
};

export const sendPasswordResetEmail = async (email: string, name: string, otp: string) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: EMAIL_USER || 'noreply@acsp.org',
    to: email,
    subject: 'Your ACSP Password Reset Code',
    html: passwordResetEmailTemplate(name, otp),
  });
};

export const sendResendVerificationEmail = async (email: string, otp: string) => {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: EMAIL_USER || 'noreply@acsp.org',
    to: email,
    subject: 'Your new ACSP Verification Code',
    html: resendVerificationEmailTemplate(otp),
  });
};

// ─── Service methods ──────────────────────────────────────────────────────────

export const registerUser = async (name: string, email: string, password: string) => {
  const existingUser = await User.findOne({ email });
  if (existingUser && existingUser.isVerified) {
    throw Object.assign(new Error('An account with this email already exists'), { status: 400 });
  }

  let user = existingUser;
  if (!user) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    user = new User({
      name,
      email,
      password: hashedPassword,
      role: UserRole.MEMBER,
      status: UserStatus.PENDING,
      isVerified: false,
    });
  } else {
    user.name = name;
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.verificationToken = hashToken(otp);
  (user as any).verificationExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  return { user, otp };
};

export const verifyRegistrationOtp = async (email: string, otp: string) => {
  const user = await User.findOne({
    email,
    verificationToken: hashToken(otp),
    verificationExpires: { $gt: Date.now() },
  }).select('+refreshToken');

  if (!user) {
    throw Object.assign(new Error('Invalid or expired code. Please request a new one.'), { status: 400 });
  }

  user.isVerified = true;
  user.status = UserStatus.PENDING_VERIFICATION;
  user.verificationToken = undefined;
  (user as any).verificationExpires = undefined;

  const { accessToken, refreshToken } = issueTokens(String(user._id));
  user.refreshToken = hashToken(refreshToken);
  await user.save();

  return { accessToken, refreshToken, user };
};

export const resendVerificationOtp = async (email: string) => {
  const user = await User.findOne({ email, isVerified: false });
  if (!user) {
    throw Object.assign(new Error('No pending registration found for this email.'), { status: 400 });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.verificationToken = hashToken(otp);
  (user as any).verificationExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  return { user, otp };
};

export const loginUser = async (email: string, password: string) => {
  const user = await User.findOne({ email }).select('+refreshToken');
  if (!user) {
    throw Object.assign(new Error('Invalid credentials'), { status: 400 });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw Object.assign(new Error('Invalid credentials'), { status: 400 });
  }

  if (user.status === 'banned') {
    throw Object.assign(new Error('Account has been banned. Contact admin for more information.'), { status: 400 });
  }

  if (!user.isVerified) {
    throw Object.assign(new Error('Please verify your email before logging in'), { status: 400 });
  }

  const { accessToken, refreshToken } = issueTokens(String(user._id));
  user.refreshToken = hashToken(refreshToken);
  await user.save();

  return { accessToken, refreshToken, user };
};

export const refreshTokens = async (refreshToken: string) => {
  let decoded: any;
  try {
    decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
  } catch {
    throw Object.assign(new Error('Invalid or expired refresh token'), { status: 401 });
  }

  const user = await User.findById(decoded.user.id).select('+refreshToken');
  if (!user || user.refreshToken !== hashToken(refreshToken)) {
    throw Object.assign(new Error('Invalid or revoked refresh token'), { status: 401 });
  }

  const { accessToken, refreshToken: newRefreshToken } = issueTokens(String(user._id));
  user.refreshToken = hashToken(newRefreshToken);
  await user.save();

  return { accessToken, refreshToken: newRefreshToken };
};

export const logoutUser = async (userId: string) => {
  const user = await User.findById(userId).select('+refreshToken');
  if (user) {
    user.refreshToken = undefined;
    await user.save();
  }
};

export const forgotPassword = async (email: string) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw Object.assign(new Error('No account found with that email address.'), { status: 404 });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.passwordResetToken = hashToken(otp);
  user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();

  return { user, otp };
};

export const verifyResetOtp = async (email: string, otp: string) => {
  const user = await User.findOne({
    email,
    passwordResetToken: hashToken(otp),
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw Object.assign(new Error('Invalid or expired code. Please request a new one.'), { status: 400 });
  }

  const resetSessionToken = jwt.sign(
    { userId: user._id, purpose: 'password-reset' },
    JWT_SECRET || 'fallback_secret_key',
    { expiresIn: '15m' }
  );

  return resetSessionToken;
};

export const resetPassword = async (resetSessionToken: string, password: string) => {
  let payload: any;
  try {
    payload = jwt.verify(resetSessionToken, JWT_SECRET || 'fallback_secret_key');
  } catch {
    throw Object.assign(new Error('Reset session has expired. Please start over.'), { status: 400 });
  }

  if (payload.purpose !== 'password-reset') {
    throw Object.assign(new Error('Invalid reset token.'), { status: 400 });
  }

  const user = await User.findById(payload.userId);
  if (!user || !user.passwordResetToken) {
    throw Object.assign(new Error('Reset session is no longer valid. Please start over.'), { status: 400 });
  }

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(password, salt);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
};
