import express from 'express';
import { body } from 'express-validator';
import { validateRequest } from '../../middleware/validateRequest';
import { authenticateToken } from '../../middleware/auth';
import {
  register,
  verifyRegistrationOtpHandler,
  resendVerificationOtpHandler,
  login,
  refresh,
  logout,
  getProfile,
  forgotPasswordHandler,
  verifyResetOtpHandler,
  resetPasswordHandler,
} from './auth.controller';

const router = express.Router();

router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
], validateRequest, register);

router.post('/verify-registration-otp', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
], validateRequest, verifyRegistrationOtpHandler);

router.post('/resend-verification-otp', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
], validateRequest, resendVerificationOtpHandler);

router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').exists().withMessage('Password is required'),
], validateRequest, login);

router.post('/refresh', refresh);

router.post('/logout', authenticateToken, logout);

router.get('/profile', authenticateToken, getProfile);

router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
], validateRequest, forgotPasswordHandler);

router.post('/verify-reset-otp', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
], validateRequest, verifyResetOtpHandler);

router.post('/reset-password', [
  body('resetSessionToken').notEmpty().withMessage('Reset session token is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
], validateRequest, resetPasswordHandler);

export default router;