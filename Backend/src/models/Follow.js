import mongoose from 'mongoose';

const followSchema = new mongoose.Schema(
  {
    followerId: { type: String, required: true },
    followingId: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'follows', versionKey: false }
);

followSchema.index({ followerId: 1, followingId: 1 }, { unique: true });

export default mongoose.model('Follow', followSchema);
