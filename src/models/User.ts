import mongoose, { Document, Schema } from 'mongoose';


// ============================================
// ENUM DEFINITIONS
// ============================================

export enum UserRole {
  ADMIN = 'admin',
  MEMBER = 'member',
  MODERATOR = 'moderator', // Optional: add if needed
  GUEST = 'guest' // Optional: add if needed
}

export enum UserStatus {
  PENDING = 'pending',
  UNVERIFIED_PROFILE = 'unverified_profile',
  PENDING_VERIFICATION = 'pending_verification',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended',
  DEACTIVATED = 'deactivated',
  BANNED = 'banned'
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  isVerified: boolean;
  verificationToken?: string;
  verificationExpires?: Date;
  rejectionReason?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  refreshToken?: string;
  profile?: {
    photo?: string;
    idCard?: string;
    phone?: string;
    institution?: string;
    specialization?: string;
    bio?: string;
  };
  preferences?: {
    emailAnnouncements?: boolean;
    emailEvents?: boolean;
    emailForum?: boolean;
    profileVisible?: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member'
  },
  status: {
    type: String,
    enum: ['pending', 'unverified_profile', 'pending_verification', 'verified', 'rejected', 'suspended', 'deactivated', 'banned'],
    default: 'pending'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: {
    type: String
  },
  verificationExpires: {
    type: Date
  },
  rejectionReason: {
    type: String
  },
  passwordResetToken: String,
  passwordResetExpires: Date,
  refreshToken: { type: String, select: false, default: null },
  profile: {
    photo: String,
    idCard: String,
    phone: String,
    institution: String,
    specialization: String,
    bio: String
  },
  preferences: {
    emailAnnouncements: { type: Boolean, default: true },
    emailEvents:        { type: Boolean, default: true },
    emailForum:         { type: Boolean, default: false },
    profileVisible:     { type: Boolean, default: true },
  }
}, {
  timestamps: true
});

export default mongoose.model<IUser>('User', UserSchema);