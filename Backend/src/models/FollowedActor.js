import mongoose from 'mongoose';

const followedActorSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    personId: { type: Number, required: true },
    personName: { type: String, default: '' },
    notifiedMovieIds: { type: [Number], default: [] },
    addedAt: { type: Date, default: Date.now },
  },
  { collection: 'followed_actors', versionKey: false }
);

followedActorSchema.index({ userId: 1, personId: 1 }, { unique: true });

export default mongoose.model('FollowedActor', followedActorSchema);
