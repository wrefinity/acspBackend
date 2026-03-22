import bcrypt from 'bcryptjs';
import User, { UserStatus } from '../../models/User';
import { uploadToCloudinary } from '../../middleware/upload';

export const getUserProfile = async (userId: string) => {
  const user = await User.findById(userId).select('-password');
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
  return user;
};

export const updateUserProfile = async (userId: string, fields: {
  phone?: string;
  institution?: string;
  specialization?: string;
  bio?: string;
  name?: string;
  email?: string;
}) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  const { phone, institution, specialization, bio, name, email } = fields;
  if (phone) user.profile = { ...user.profile, phone };
  if (institution) user.profile = { ...user.profile, institution };
  if (specialization) user.profile = { ...user.profile, specialization };
  if (bio) user.profile = { ...user.profile, bio };
  if (name) user.name = name;
  if (email) user.email = email;

  if (user.status === UserStatus.PENDING_VERIFICATION && user.profile?.photo && user.profile?.idCard) {
    user.status = UserStatus.VERIFIED;
  }

  await user.save();
  return user;
};

export const uploadUserProfileFiles = async (
  userId: string,
  fields: { phone?: string; institution?: string; specialization?: string; bio?: string; name?: string; email?: string },
  files: { [fieldname: string]: Express.Multer.File[] }
) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  const { phone, institution, specialization, bio, name, email } = fields;
  if (phone) user.profile = { ...user.profile, phone };
  if (institution) user.profile = { ...user.profile, institution };
  if (specialization) user.profile = { ...user.profile, specialization };
  if (bio) user.profile = { ...user.profile, bio };
  if (name) user.name = name;
  if (email) user.email = email;

  if (files['photo']) {
    const url = await uploadToCloudinary(files['photo'][0].buffer, 'acsp/profiles');
    user.profile = { ...user.profile, photo: url };
  }
  if (files['idCard']) {
    const url = await uploadToCloudinary(files['idCard'][0].buffer, 'acsp/id-cards');
    user.profile = { ...user.profile, idCard: url };
  }

  // Stays pending_verification until admin approves
  await user.save();
  return user;
};

export const changeUserPassword = async (userId: string, currentPassword: string, newPassword: string) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) throw Object.assign(new Error('Current password is incorrect'), { status: 400 });

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  await user.save();
};

export const updateUserPreferences = async (userId: string, prefs: {
  emailAnnouncements?: boolean;
  emailEvents?: boolean;
  emailForum?: boolean;
  profileVisible?: boolean;
}) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  user.preferences = {
    emailAnnouncements: prefs.emailAnnouncements ?? user.preferences?.emailAnnouncements ?? true,
    emailEvents:        prefs.emailEvents        ?? user.preferences?.emailEvents        ?? true,
    emailForum:         prefs.emailForum         ?? user.preferences?.emailForum         ?? false,
    profileVisible:     prefs.profileVisible     ?? user.preferences?.profileVisible     ?? true,
  };

  await user.save();
  return user.preferences;
};

export const getAllUsers = async (page: number, limit: number) => {
  const skip = (page - 1) * limit;
  const filter = { role: { $ne: 'super_admin' } };

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return { users, total, pages: Math.ceil(total / limit) };
};

export const getUserById = async (userId: string) => {
  const user = await User.findById(userId).select('-password');
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
  return user;
};

export const verifyOrRejectUser = async (userId: string, action: string, reason?: string) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  if (action === 'approve') {
    user.status = UserStatus.VERIFIED;
  } else if (action === 'reject') {
    user.status = UserStatus.REJECTED;
    user.rejectionReason = reason;
  } else {
    throw Object.assign(new Error('Invalid action. Use "approve" or "reject"'), { status: 400 });
  }

  await user.save();
  return user;
};

export const banOrUnbanUser = async (userId: string, action: string, reason?: string) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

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
    throw Object.assign(new Error('Invalid action. Use "ban" or "unban"'), { status: 400 });
  }

  await user.save();
  return user;
};

export const getUserDetails = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
  return user;
};

export const assignUserRole = async (requesterId: string, targetUserId: string, role: string) => {
  const user = await User.findById(targetUserId);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  if (user.role === 'super_admin' && role !== 'super_admin') {
    throw Object.assign(new Error('Cannot change the role of another super admin'), { status: 403 });
  }

  user.role = role as any;
  await user.save();
  return user;
};

export const deleteUser = async (targetUserId: string) => {
  const user = await User.findById(targetUserId);
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  if (user.role === 'super_admin') {
    throw Object.assign(new Error('Cannot delete a super admin account'), { status: 403 });
  }

  await user.deleteOne();
};
