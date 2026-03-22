import { Request, Response } from 'express';
import {
  getUserProfile,
  updateUserProfile,
  uploadUserProfileFiles,
  changeUserPassword,
  updateUserPreferences,
  getAllUsers,
  getUserById,
  verifyOrRejectUser,
  banOrUnbanUser,
  getUserDetails,
  assignUserRole,
  deleteUser,
} from './users.service';

interface AuthRequest extends Request {
  user?: any;
}

const profileShape = (user: any) => ({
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

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await getUserProfile(req.user._id);
    return res.json(user);
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await updateUserProfile(req.user.id, req.body);
    return res.json({ message: 'Profile updated successfully', user: profileShape(user) });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const uploadProfile = async (req: AuthRequest, res: Response) => {
  try {
    const files = (req.files || {}) as { [fieldname: string]: Express.Multer.File[] };
    const user = await uploadUserProfileFiles(req.user.id, req.body, files);
    return res.json({ message: 'Profile updated successfully', user: profileShape(user) });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await changeUserPassword(req.user.id, currentPassword, newPassword);
    return res.json({ message: 'Password changed successfully' });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const updatePreferences = async (req: AuthRequest, res: Response) => {
  try {
    const preferences = await updateUserPreferences(req.user.id, req.body);
    return res.json({ message: 'Preferences saved', preferences });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const getUsers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const { users, total, pages } = await getAllUsers(page, limit);
    return res.json({ users, pagination: { page, limit, total, pages } });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const getUser = async (req: Request, res: Response) => {
  try {
    const user = await getUserById(req.params.id);
    return res.json(user);
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const verifyUser = async (req: Request, res: Response) => {
  try {
    const { action, reason } = req.body;
    const user = await verifyOrRejectUser(req.params.id, action, reason);
    return res.json({ message: `User ${action}ed successfully`, user });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const banUser = async (req: Request, res: Response) => {
  try {
    const { action, reason } = req.body;
    const user = await banOrUnbanUser(req.params.id, action, reason);
    return res.json({ message: `User ${action}ned successfully`, user });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const getUserDetailsHandler = async (req: Request, res: Response) => {
  try {
    const user = await getUserDetails(req.params.id);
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
      updatedAt: user.updatedAt,
    });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const assignRole = async (req: AuthRequest, res: Response) => {
  try {
    const user = await assignUserRole(req.user.id, req.params.id, req.body.role);
    return res.json({ message: 'User role updated successfully', user });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};

export const deleteUserHandler = async (req: Request, res: Response) => {
  try {
    await deleteUser(req.params.id);
    return res.json({ message: 'User deleted successfully' });
  } catch (error: any) {
    return res.status(error.status || 500).json({ message: error.message || 'Server error' });
  }
};
