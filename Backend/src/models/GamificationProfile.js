import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, required: true },
    earnedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const gamificationProfileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    points: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastCheckInDate: { type: String, default: null }, // YYYY-MM-DD (UTC)
    badges: { type: [badgeSchema], default: [] },
  },
  { collection: 'gamification_profiles', versionKey: false }
);

export default mongoose.model('GamificationProfile', gamificationProfileSchema);
