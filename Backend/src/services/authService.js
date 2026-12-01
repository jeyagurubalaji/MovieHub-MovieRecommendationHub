import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { generateToken } from '../utils/jwt.js';
import { verifyGoogleIdToken } from '../utils/googleAuth.js';
import { serializeUser } from '../utils/serializers.js';
import { sendPasswordResetOtp } from './emailService.js';
import { gamificationService } from './gamificationService.js';

export const authService = {
  async register({ displayName, email, password }) {
    if (!displayName?.trim() || !email?.trim() || !password) {
      throw new ApiError('Display name, email, and password are required', 400);
    }
    if (password.length < 8) {
      throw new ApiError('Password must be at least 8 characters', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new ApiError('An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      displayName: displayName.trim(),
      provider: 'LOCAL',
      createdAt: new Date(),
      lastLoginAt: new Date(),
    });

    await gamificationService.checkIn(user._id);

    const token = generateToken(user._id, user.email);
    return {
      token,
      tokenType: 'Bearer',
      user: serializeUser(user),
    };
  },

  async login({ email, password }) {
    if (!email?.trim() || !password) {
      throw new ApiError('Email and password are required', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new ApiError('Invalid email or password', 401);
    }

    if (user.provider === 'GOOGLE' || !user.passwordHash) {
      throw new ApiError('This account uses Google Sign-In. Please continue with Google.', 409);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new ApiError('Invalid email or password', 401);
    }

    user.lastLoginAt = new Date();
    await user.save();
    await gamificationService.checkIn(user._id);

    const token = generateToken(user._id, user.email);
    return {
      token,
      tokenType: 'Bearer',
      user: serializeUser(user),
    };
  },

  async loginWithGoogle({ idToken }) {
    const payload = await verifyGoogleIdToken(idToken);
    const googleId = payload.sub;
    const email = payload.email.toLowerCase().trim();
    const name = payload.name || email;
    const picture = payload.picture || null;

    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    if (!user) {
      user = await User.create({
        email,
        displayName: name,
        profilePictureUrl: picture,
        provider: 'GOOGLE',
        googleId,
        createdAt: new Date(),
        lastLoginAt: new Date(),
      });
    } else {
      if (!user.googleId) {
        user.googleId = googleId;
      }
      if (!user.profilePictureUrl && picture) {
        user.profilePictureUrl = picture;
      }
      user.lastLoginAt = new Date();
      await user.save();
    }

    await gamificationService.checkIn(user._id);

    const token = generateToken(user._id, user.email);
    return {
      token,
      tokenType: 'Bearer',
      user: serializeUser(user),
    };
  },

  async forgotPassword({ email }) {
    if (!email?.trim()) {
      throw new ApiError('Email is required', 400);
    }
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (user) {
      const otp = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
      user.passwordResetToken = otp;
      user.passwordResetTokenExpiry = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();
      await sendPasswordResetOtp(user.email, otp);
    }
  },

  async resetPassword({ email, otp, newPassword }) {
    if (!email?.trim() || !otp?.trim() || !newPassword) {
      throw new ApiError('Email, OTP code, and new password are required', 400);
    }
    if (newPassword.length < 8) {
      throw new ApiError('Password must be at least 8 characters', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new ApiError('Invalid email or code', 400);
    }

    if (!user.passwordResetToken || user.passwordResetToken !== otp.trim()) {
      throw new ApiError('Invalid verification code (OTP)', 400);
    }

    if (!user.passwordResetTokenExpiry || user.passwordResetTokenExpiry < new Date()) {
      throw new ApiError('Verification code has expired. Please request a new one.', 400);
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordResetToken = null;
    user.passwordResetTokenExpiry = null;
    await user.save();
  },
};
