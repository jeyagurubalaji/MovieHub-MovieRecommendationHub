import crypto from 'crypto';
import Review from '../models/Review.js';
import { ApiError } from '../utils/apiError.js';
import { gamificationService } from './gamificationService.js';

const REPORT_HIDE_THRESHOLD = 5;

export const reviewService = {
  async getReviewsForMovie(movieId) {
    return Review.find({ movieId: Number(movieId), hidden: false }).sort({ createdAt: -1 });
  },

  async createReview(user, { movieId, rating, text, spoiler = false }) {
    if (movieId === undefined || movieId === null) {
      throw new ApiError('movieId is required', 400);
    }
    if (typeof rating !== 'number' || rating < 0.5 || rating > 10) {
      throw new ApiError('Rating must be between 0.5 and 10', 400);
    }
    if (!text?.trim()) {
      throw new ApiError('Review text is required', 400);
    }

    const uid = String(user._id);
    const saved = await Review.create({
      movieId: Number(movieId),
      userId: uid,
      userDisplayName: user.displayName,
      userProfilePictureUrl: user.profilePictureUrl ?? null,
      rating,
      text: text.trim(),
      spoiler: Boolean(spoiler),
      createdAt: new Date(),
    });

    const totalReviews = await Review.countDocuments({ userId: uid });
    await gamificationService.onReviewWritten(uid, totalReviews);

    return saved;
  },

  async toggleLike(reviewId, userId) {
    const review = await Review.findById(reviewId);
    if (!review) throw new ApiError('Review not found', 404);

    const uid = String(userId);
    const idx = review.likedByUserIds.indexOf(uid);
    if (idx >= 0) {
      review.likedByUserIds.splice(idx, 1);
    } else {
      review.likedByUserIds.push(uid);
    }
    await review.save();
    return review;
  },

  async addReply(reviewId, user, { text }) {
    if (!text?.trim()) {
      throw new ApiError('Reply text is required', 400);
    }
    const review = await Review.findById(reviewId);
    if (!review) throw new ApiError('Review not found', 404);

    review.replies.push({
      id: crypto.randomUUID(),
      userId: String(user._id),
      userDisplayName: user.displayName,
      text: text.trim(),
      createdAt: new Date(),
    });
    await review.save();
    return review;
  },

  async reportReview(reviewId, userId) {
    const review = await Review.findById(reviewId);
    if (!review) throw new ApiError('Review not found', 404);

    const uid = String(userId);
    if (!review.reportedByUserIds.includes(uid)) {
      review.reportedByUserIds.push(uid);
    }
    if (review.reportedByUserIds.length >= REPORT_HIDE_THRESHOLD) {
      review.hidden = true;
    }
    await review.save();
  },

  async deleteReview(reviewId, user) {
    const review = await Review.findById(reviewId);
    if (!review) throw new ApiError('Review not found', 404);

    if (review.userId !== String(user._id)) {
      throw new ApiError('You can only delete your own reviews', 403);
    }
    await Review.deleteOne({ _id: reviewId });
  },
};
