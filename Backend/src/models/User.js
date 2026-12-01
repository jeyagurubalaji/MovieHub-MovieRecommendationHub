import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, default: null },
    displayName: { type: String, required: true, trim: true },
    profilePictureUrl: { type: String, default: null },
    provider: { type: String, enum: ['LOCAL', 'GOOGLE'], default: 'LOCAL' },
    googleId: { type: String, default: null, index: true },
    roles: { type: [String], default: ['USER'] },
    darkMode: { type: Boolean, default: true },
    preferredLanguages: { type: [String], default: [] },
    bio: { type: String, default: null },
    publicProfile: { type: Boolean, default: true },
    publicWatchlist: { type: Boolean, default: false },
    language: { type: String, default: 'en' },
    highContrastMode: { type: Boolean, default: false },
    fontSizeScale: { type: String, default: 'normal' },
    passwordResetToken: { type: String, default: null },
    passwordResetTokenExpiry: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
    lastLoginAt: { type: Date, default: Date.now },
  },
  { collection: 'users', versionKey: false }
);

export default mongoose.model('User', userSchema);
