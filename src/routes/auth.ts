import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User, { UserRole, UserStatus } from '../models/User';
import { body, validationResult } from 'express-validator';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { authenticateToken } from '../middleware/auth';
import { CLIENT_URL, EMAIL_PASS, EMAIL_USER, JWT_SECRET, REFRESH_TOKEN_SECRET } from '../secrets';

interface AuthRequest extends Request {
  user?: any;
}

const router = express.Router();

// ─── Helpers ─────────────────────────────────────────────────────────────────

const hashToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex');

const issueTokens = (userId: string) => {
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

const userShape = (user: any) => ({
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

// ─── Register ────────────────────────────────────────────────────────────────

router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({ message: 'An account with this email already exists' });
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

    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: EMAIL_USER, pass: EMAIL_PASS }
      });
      await transporter.sendMail({
        from: EMAIL_USER || 'noreply@acsp.org',
        to: email,
        subject: 'Your ACSP Email Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f5f7fa; padding: 40px 20px;">
            <div style="background: white; border-radius: 12px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
              <div style="text-align: center; margin-bottom: 32px;">
                <div style="display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; background: #0A1A4A; border-radius: 12px;">
                  <span style="color: #1DB954; font-size: 28px;">🔐</span>
                </div>
                <h2 style="color: #0A1A4A; margin: 16px 0 4px;">Verify Your Email</h2>
                <p style="color: #6b7280; font-size: 14px; margin: 0;">Association of Cybersecurity Practitioners</p>
              </div>
              <p style="color: #374151;">Hello <strong>${name}</strong>,</p>
              <p style="color: #374151;">Welcome to ACSP! Use the 6-digit code below to verify your email address. It expires in <strong>15 minutes</strong>.</p>
              <div style="text-align: center; margin: 32px 0;">
                <div style="display: inline-block; background: #f5f7fa; border: 2px dashed #1DB954; border-radius: 12px; padding: 20px 40px;">
                  <span style="font-size: 40px; font-weight: 900; letter-spacing: 12px; color: #0A1A4A; font-family: monospace;">${otp}</span>
                </div>
              </div>
              <p style="color: #6b7280; font-size: 13px;">Enter this code on the registration page to activate your account. Do not share this code with anyone.</p>
              <p style="color: #6b7280; font-size: 13px;">If you did not create an ACSP account, you can safely ignore this email.</p>
              <hr style="margin: 28px 0; border: none; border-top: 1px solid #e5e7eb;">
              <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">© ${new Date().getFullYear()} Association of Cybersecurity Practitioners. All rights reserved.</p>
            </div>
          </div>
        `
      });
    } catch (emailError) {
      console.error('OTP email send error:', emailError);
    }

    return res.status(201).json({ message: 'A 6-digit verification code has been sent to your email.' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during registration' });
  }
});

// ─── Verify registration OTP ─────────────────────────────────────────────────

router.post('/verify-registration-otp', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email, otp } = req.body;

    const user = await User.findOne({
      email,
      verificationToken: hashToken(otp),
      verificationExpires: { $gt: Date.now() }
    }).select('+refreshToken');

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired code. Please request a new one.' });
    }

    user.isVerified = true;
    user.status = UserStatus.PENDING_VERIFICATION;
    user.verificationToken = undefined;
    (user as any).verificationExpires = undefined;

    const { accessToken, refreshToken } = issueTokens(String(user._id));
    user.refreshToken = hashToken(refreshToken);
    await user.save();

    return res.status(200).json({
      token: accessToken,
      refreshToken,
      user: userShape(user),
      message: 'Email verified successfully. Please complete your profile.'
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during verification' });
  }
});

// ─── Resend registration OTP ──────────────────────────────────────────────────

router.post('/resend-verification-otp', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email')
], async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email, isVerified: false });
    if (!user) {
      return res.status(400).json({ message: 'No pending registration found for this email.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationToken = hashToken(otp);
    (user as any).verificationExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    try {
      const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: EMAIL_USER, pass: EMAIL_PASS } });
      await transporter.sendMail({
        from: EMAIL_USER || 'noreply@acsp.org',
        to: email,
        subject: 'Your new ACSP Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f5f7fa; padding: 40px 20px;">
            <div style="background: white; border-radius: 12px; padding: 40px;">
              <h2 style="color: #0A1A4A; text-align: center;">New Verification Code</h2>
              <p style="color: #374151;">Here is your new 6-digit code (expires in 15 minutes):</p>
              <div style="text-align: center; margin: 32px 0;">
                <div style="display: inline-block; background: #f5f7fa; border: 2px dashed #1DB954; border-radius: 12px; padding: 20px 40px;">
                  <span style="font-size: 40px; font-weight: 900; letter-spacing: 12px; color: #0A1A4A; font-family: monospace;">${otp}</span>
                </div>
              </div>
              <p style="font-size: 12px; color: #9ca3af; text-align: center;">© ${new Date().getFullYear()} Association of Cybersecurity Practitioners</p>
            </div>
          </div>
        `
      });
    } catch (e) { console.error('Resend OTP error:', e); }

    return res.status(200).json({ message: 'A new verification code has been sent to your email.' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── Login ────────────────────────────────────────────────────────────────────

router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').exists().withMessage('Password is required')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+refreshToken');
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    if (user.status === 'banned') {
      return res.status(400).json({ message: 'Account has been banned. Contact admin for more information.' });
    }

    if (!user.isVerified) {
      return res.status(400).json({ message: 'Please verify your email before logging in' });
    }

    const { accessToken, refreshToken } = issueTokens(String(user._id));
    user.refreshToken = hashToken(refreshToken);
    await user.save();

    return res.json({
      token: accessToken,
      refreshToken,
      user: userShape(user),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during login' });
  }
});

// ─── Refresh tokens ───────────────────────────────────────────────────────────

router.post('/refresh', async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(401).json({ message: 'Refresh token required' });
  }

  try {
    const decoded: any = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.user.id).select('+refreshToken');

    if (!user || user.refreshToken !== hashToken(refreshToken)) {
      return res.status(401).json({ message: 'Invalid or revoked refresh token' });
    }

    const { accessToken, refreshToken: newRefreshToken } = issueTokens(String(user._id));
    user.refreshToken = hashToken(newRefreshToken);
    await user.save();

    return res.json({ token: accessToken, refreshToken: newRefreshToken });
  } catch {
    return res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
});

// ─── Logout ───────────────────────────────────────────────────────────────────

router.post('/logout', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id).select('+refreshToken');
    if (user) {
      user.refreshToken = undefined;
      await user.save();
    }
    return res.json({ message: 'Logged out successfully' });
  } catch {
    return res.status(500).json({ message: 'Server error during logout' });
  }
});

// ─── Get profile ──────────────────────────────────────────────────────────────

router.get('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(userShape(user));
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── Forgot password ──────────────────────────────────────────────────────────

router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email } = req.body;
    const user = await User.findOne({ email });
    const genericMessage = 'If an account with that email exists, a 6-digit reset code has been sent.';

    if (!user) {
      return res.status(200).json({ message: genericMessage });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.passwordResetToken = hashToken(otp);
    user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    try {
      const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: EMAIL_USER, pass: EMAIL_PASS } });
      await transporter.sendMail({
        from: EMAIL_USER || 'noreply@acsp.org',
        to: user.email,
        subject: 'Your ACSP Password Reset Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f5f7fa; padding: 40px 20px;">
            <div style="background: white; border-radius: 12px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
              <div style="text-align: center; margin-bottom: 32px;">
                <div style="display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; background: #0A1A4A; border-radius: 12px;">
                  <span style="color: #1DB954; font-size: 28px;">🔒</span>
                </div>
                <h2 style="color: #0A1A4A; margin: 16px 0 4px;">Password Reset Code</h2>
                <p style="color: #6b7280; font-size: 14px; margin: 0;">Association of Cybersecurity Practitioners</p>
              </div>
              <p style="color: #374151;">Hello <strong>${user.name}</strong>,</p>
              <p style="color: #374151;">Use the code below to reset your password. It expires in <strong>10 minutes</strong>.</p>
              <div style="text-align: center; margin: 32px 0;">
                <div style="display: inline-block; background: #f5f7fa; border: 2px dashed #1DB954; border-radius: 12px; padding: 20px 40px;">
                  <span style="font-size: 40px; font-weight: 900; letter-spacing: 12px; color: #0A1A4A; font-family: monospace;">${otp}</span>
                </div>
              </div>
              <p style="color: #6b7280; font-size: 13px;">Enter this code on the password reset page. Do not share this code with anyone.</p>
              <p style="color: #6b7280; font-size: 13px;">If you didn't request a password reset, you can safely ignore this email.</p>
              <hr style="margin: 28px 0; border: none; border-top: 1px solid #e5e7eb;">
              <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">© ${new Date().getFullYear()} Association of Cybersecurity Practitioners. All rights reserved.</p>
            </div>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Email sending error:', emailError);
    }

    return res.status(200).json({ message: genericMessage });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── Verify reset OTP ─────────────────────────────────────────────────────────

router.post('/verify-reset-otp', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email, otp } = req.body;

    const user = await User.findOne({
      email,
      passwordResetToken: hashToken(otp),
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired code. Please request a new one.' });
    }

    const resetSessionToken = jwt.sign(
      { userId: user._id, purpose: 'password-reset' },
      JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '15m' }
    );

    return res.status(200).json({ resetSessionToken, message: 'Code verified. You may now set a new password.' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── Reset password ───────────────────────────────────────────────────────────

router.post('/reset-password', [
  body('resetSessionToken').notEmpty().withMessage('Reset session token is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { resetSessionToken, password } = req.body;

    let payload: any;
    try {
      payload = jwt.verify(resetSessionToken, JWT_SECRET || 'fallback_secret_key');
    } catch {
      return res.status(400).json({ message: 'Reset session has expired. Please start over.' });
    }

    if (payload.purpose !== 'password-reset') {
      return res.status(400).json({ message: 'Invalid reset token.' });
    }

    const user = await User.findById(payload.userId);
    if (!user || !user.passwordResetToken) {
      return res.status(400).json({ message: 'Reset session is no longer valid. Please start over.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return res.status(200).json({ message: 'Password reset successfully. You can now sign in.' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;
