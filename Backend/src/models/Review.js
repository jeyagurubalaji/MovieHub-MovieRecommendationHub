import mongoose from 'mongoose';

const reviewReplySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    userId: { type: String, required: true },
    userDisplayName: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    movieId: { type: Number, required: true, index: true },
    userId: { type: String, required: true, index: true },
    userDisplayName: { type: String, required: true },
    userProfilePictureUrl: { type: String, default: null },
    rating: { type: Number, required: true, min: 0.5, max: 10 },
    text: { type: String, required: true },
    spoiler: { type: Boolean, default: false },
    likedByUserIds: { type: [String], default: [] },
    replies: { type: [reviewReplySchema], default: [] },
    reportedByUserIds: { type: [String], default: [] },
    hidden: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'reviews', versionKey: false }
);

export default mongoose.model('Review', reviewSchema);
