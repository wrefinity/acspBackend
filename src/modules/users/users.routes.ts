import express from 'express';
import { body } from 'express-validator';
import { authenticateToken, requireAdmin, requireSuperAdmin } from '../../middleware/auth';
import { upload } from '../../middleware/upload';
import { validateRequest } from '../../middleware/validateRequest';
import {
  getProfile,
  updateProfile,
  uploadProfile,
  changePassword,
  updatePreferences,
  getUsers,
  getUser,
  verifyUser,
  banUser,
  getUserDetailsHandler,
  assignRole,
  deleteUserHandler,
} from './users.controller';

const router = express.Router();

// ─── Current user routes ──────────────────────────────────────────────────────

router.get('/profile', authenticateToken, getProfile);

router.put('/profile', authenticateToken, [
  body('phone').optional().isMobilePhone('any').withMessage('Please enter a valid phone number'),
  body('institution').optional().trim().isLength({ min: 2 }).withMessage('Institution must be at least 2 characters'),
  body('specialization').optional().trim().isLength({ min: 2 }).withMessage('Specialization must be at least 2 characters'),
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio must be less than 500 characters'),
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').optional().isEmail().withMessage('Please enter a valid email'),
], validateRequest, updateProfile);

router.put('/profile/upload', authenticateToken, upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'idCard', maxCount: 1 },
]), uploadProfile);

router.post('/change-password', authenticateToken, [
  body('currentPassword').exists().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long'),
], validateRequest, changePassword);

router.put('/preferences', authenticateToken, updatePreferences);

// ─── Admin routes ─────────────────────────────────────────────────────────────

router.get('/', authenticateToken, requireAdmin, getUsers);

router.get('/:id', authenticateToken, requireAdmin, getUser);

router.patch('/:id/verify', authenticateToken, requireAdmin, verifyUser);

router.patch('/:id/ban', authenticateToken, requireAdmin, banUser);

router.get('/:id/details', authenticateToken, requireAdmin, getUserDetailsHandler);

// ─── Super admin routes ───────────────────────────────────────────────────────

router.patch('/:id/role', authenticateToken, requireSuperAdmin, [
  body('role').isIn(['super_admin', 'admin', 'member']).withMessage('Invalid role. Must be super_admin, admin, or member'),
], validateRequest, assignRole);

router.delete('/:id', authenticateToken, requireSuperAdmin, deleteUserHandler);

export default router;
