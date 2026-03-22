import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User, { UserStatus } from '../models/User';
import { authenticateToken, requireAdmin, requireSuperAdmin } from '../middleware/auth';
import { upload, uploadToCloudinary } from '../middleware/upload';
import { body, validationResult } from 'express-validator';

interface AuthRequest extends Request {
  user?: any;
}

const router = express.Router();

// ─── Current user routes (static paths first) ────────────────────────────────

// Get current user profile
router.get('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile (text fields only)
router.put('/profile', authenticateToken, [
  body('phone').optional().isMobilePhone('any').withMessage('Please enter a valid phone number'),
  body('institution').optional().trim().isLength({ min: 2 }).withMessage('Institution must be at least 2 characters'),
  body('specialization').optional().trim().isLength({ min: 2 }).withMessage('Specialization must be at least 2 characters'),
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio must be less than 500 characters'),
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').optional().isEmail().withMessage('Please enter a valid email')
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const userId = req.user.id;
    const { phone, institution, specialization, bio, name, email } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (phone) user.profile = { ...user.profile, phone };
    if (institution) user.profile = { ...user.profile, institution };
    if (specialization) user.profile = { ...user.profile, specialization };
    if (bio) user.profile = { ...user.profile, bio };
    if (name) user.name = name;
    if (email) user.email = email;

    if (user.status === UserStatus.PENDING_VERIFICATION &&
        user.profile?.photo &&
        user.profile?.idCard) {
      user.status = UserStatus.VERIFIED;
    }

    await user.save();

    return res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        profile: user.profile,
        preferences: user.preferences,
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile with file uploads (Cloudinary)
router.put('/profile/upload', authenticateToken, upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'idCard', maxCount: 1 }
]), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { phone, institution, specialization, bio, name, email } = req.body;
    if (phone) user.profile = { ...user.profile, phone };
    if (institution) user.profile = { ...user.profile, institution };
    if (specialization) user.profile = { ...user.profile, specialization };
    if (bio) user.profile = { ...user.profile, bio };
    if (name) user.name = name;
    if (email) user.email = email;

    if (req.files) {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      if (files['photo']) {
        const url = await uploadToCloudinary(files['photo'][0].buffer, 'acsp/profiles');
        user.profile = { ...user.profile, photo: url };
      }
      if (files['idCard']) {
        const url = await uploadToCloudinary(files['idCard'][0].buffer, 'acsp/id-cards');
        user.profile = { ...user.profile, idCard: url };
      }
    }

    if (user.status === UserStatus.PENDING_VERIFICATION && user.profile?.photo && user.profile?.idCard) {
      user.status = UserStatus.PENDING_VERIFICATION; // stays pending until admin approves
    }

    await user.save();

    return res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        profile: user.profile,
        preferences: user.preferences,
      }
    });
  } catch (error) {
    console.error('Update profile upload error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Change password
router.post('/change-password', authenticateToken, [
  body('currentPassword').exists().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long')
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Update notification preferences
router.put('/preferences', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { emailAnnouncements, emailEvents, emailForum, profileVisible } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.preferences = {
      emailAnnouncements: emailAnnouncements ?? user.preferences?.emailAnnouncements ?? true,
      emailEvents:        emailEvents        ?? user.preferences?.emailEvents        ?? true,
      emailForum:         emailForum         ?? user.preferences?.emailForum         ?? false,
      profileVisible:     profileVisible     ?? user.preferences?.profileVisible     ?? true,
    };

    await user.save();

    return res.json({
      message: 'Preferences saved',
      preferences: user.preferences,
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── Admin routes ─────────────────────────────────────────────────────────────

// Get all users (excludes super_admin)
router.get('/', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const filter = { role: { $ne: 'super_admin' } };

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user by ID
router.get('/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Verify or reject user
router.patch('/:id/verify', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { action, reason } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (action === 'approve') {
      user.status = UserStatus.VERIFIED;
    } else if (action === 'reject') {
      user.status = UserStatus.REJECTED;
      user.rejectionReason = reason;
    } else {
      return res.status(400).json({ message: 'Invalid action. Use "approve" or "reject"' });
    }

    await user.save();
    return res.json({ message: `User ${action}ed successfully`, user });
  } catch (error) {
    console.error('Verify user error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Ban or unban user
router.patch('/:id/ban', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { action, reason } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (action === 'ban') {
      user.status = UserStatus.BANNED;
      user.rejectionReason = reason || 'Banned by admin';
    } else if (action === 'unban') {
      if (user.profile?.photo && user.profile?.idCard) {
        user.status = UserStatus.VERIFIED;
      } else if (user.profile) {
        user.status = UserStatus.PENDING_VERIFICATION;
      } else {
        user.status = UserStatus.PENDING;
      }
      user.rejectionReason = undefined;
    } else {
      return res.status(400).json({ message: 'Invalid action. Use "ban" or "unban"' });
    }

    await user.save();
    return res.json({ message: `User ${action}ned successfully`, user });
  } catch (error) {
    console.error('Ban user error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Get user details (full profile)
router.get('/:id/details', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      isVerified: user.isVerified,
      profile: user.profile,
      rejectionReason: user.rejectionReason,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    });
  } catch (error) {
    console.error('Get user details error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// ─── Super admin routes ───────────────────────────────────────────────────────

// Assign role
router.patch('/:id/role', authenticateToken, requireSuperAdmin, [
  body('role').isIn(['super_admin', 'admin', 'member']).withMessage('Invalid role. Must be super_admin, admin, or member')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'super_admin' && req.body.role !== 'super_admin') {
      return res.status(403).json({ message: 'Cannot change the role of another super admin' });
    }

    user.role = req.body.role;
    await user.save();

    return res.json({ message: 'User role updated successfully', user });
  } catch (error) {
    console.error('Update role error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/:id', authenticateToken, requireSuperAdmin, async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'super_admin') {
      return res.status(403).json({ message: 'Cannot delete a super admin account' });
    }

    await user.deleteOne();
    return res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;
