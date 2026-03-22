import { Request, Response } from 'express';
import User from '../../models/User';
import {
  registerUser,
  verifyRegistrationOtp,
  resendVerificationOtp,
  loginUser,
  refreshTokens,
  logoutUser,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendResendVerificationEmail,
  userShape,
} from './auth.service';

interface AuthRequest extends Request {
  user?: any;
}

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const { user, otp } = await registerUser(name, email, password);

    try {
      await sendVerificationEmail(email, name, otp);
    } catch (emailError) {
      console.error('OTP email send error:', emailError);
    }

    return res.status(201).json({ message: 'A 6-digit verification code has been sent to your email.' });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error during registration' });
  }
};

export const verifyRegistrationOtpHandler = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    const { accessToken, refreshToken, user } = await verifyRegistrationOtp(email, otp);

    return res.status(200).json({
      token: accessToken,
      refreshToken,
      user: userShape(user),
      message: 'Email verified successfully. Please complete your profile.',
    });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error during verification' });
  }
};

export const resendVerificationOtpHandler = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const { otp } = await resendVerificationOtp(email);

    try {
      await sendResendVerificationEmail(email, otp);
    } catch (e) {
      console.error('Resend OTP error:', e);
    }

    return res.status(200).json({ message: 'A new verification code has been sent to your email.' });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const { accessToken, refreshToken, user } = await loginUser(email, password);

    return res.json({ token: accessToken, refreshToken, user: userShape(user) });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error during login' });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token required' });
    }

    const tokens = await refreshTokens(refreshToken);
    return res.json({ token: tokens.accessToken, refreshToken: tokens.refreshToken });
  } catch (error: any) {
    return res.status(error.status || 401).json({ message: error.message || 'Invalid or expired refresh token' });
  }
};

export const logout = async (req: AuthRequest, res: Response) => {
  try {
    await logoutUser(req.user?.id);
    return res.json({ message: 'Logged out successfully' });
  } catch {
    return res.status(500).json({ message: 'Server error during logout' });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(userShape(user));
  } catch {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const forgotPasswordHandler = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const { user, otp } = await forgotPassword(email);

    try {
      await sendPasswordResetEmail(user.email, user.name, otp);
    } catch (emailError) {
      console.error('Email sending error:', emailError);
    }

    return res.status(200).json({ message: 'A 6-digit reset code has been sent to your email.' });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const verifyResetOtpHandler = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    const resetSessionToken = await verifyResetOtp(email, otp);
    return res.status(200).json({ resetSessionToken, message: 'Code verified. You may now set a new password.' });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const resetPasswordHandler = async (req: Request, res: Response) => {
  try {
    const { resetSessionToken, password } = req.body;
    await resetPassword(resetSessionToken, password);
    return res.status(200).json({ message: 'Password reset successfully. You can now sign in.' });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};
