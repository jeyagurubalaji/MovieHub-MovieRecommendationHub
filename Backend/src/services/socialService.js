import Follow from '../models/Follow.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import LibraryItem from '../models/LibraryItem.js';
import { ApiError } from '../utils/apiError.js';
import { gamificationService } from './gamificationService.js';

export const socialService = {
  async follow(followerId, followingId) {
    const fId = String(followerId);
    const tId = String(followingId);
    if (fId === tId) {
      throw new ApiError("You can't follow yourself", 400);
    }

    const exists = await Follow.exists({ followerId: fId, followingId: tId });
    if (exists) return;

    await Follow.create({ followerId: fId, followingId: tId, createdAt: new Date() });
    const totalFollowing = await Follow.countDocuments({ followerId: fId });
    await gamificationService.onFollowedSomeone(fId, totalFollowing);
  },

  async unfollow(followerId, followingId) {
    await Follow.deleteOne({
      followerId: String(followerId),
      followingId: String(followingId),
    });
  },

  async getFollowers(userId) {
    const follows = await Follow.find({ followingId: String(userId) });
    const ids = follows.map((f) => f.followerId);
    return User.find({ _id: { $in: ids } });
  },

  async getFollowing(userId) {
    const follows = await Follow.find({ followerId: String(userId) });
    const ids = follows.map((f) => f.followingId);
    return User.find({ _id: { $in: ids } });
  },

  async getPublicProfile(targetUserId, requestingUserId = null) {
    const target = await User.findById(targetUserId);
    if (!target) throw new ApiError('User not found', 404);
    if (!target.publicProfile) {
      throw new ApiError('This profile is private', 403);
    }

    const tId = String(target._id);
    const [followerCount, followingCount, reviewCount, moviesWatchedCount, gamificationProfile] =
      await Promise.all([
        Follow.countDocuments({ followingId: tId }),
        Follow.countDocuments({ followerId: tId }),
        Review.countDocuments({ userId: tId }),
        LibraryItem.countDocuments({ userId: tId, type: 'WATCHED' }),
        gamificationService.getOrCreateProfile(tId),
      ]);

    const isFollowedByCurrentUser = requestingUserId
      ? Boolean(await Follow.exists({ followerId: String(requestingUserId), followingId: tId }))
      : false;

    return {
      id: tId,
      displayName: target.displayName,
      profilePictureUrl: target.profilePictureUrl ?? null,
      bio: target.bio ?? null,
      memberSince: target.createdAt,
      followerCount,
      followingCount,
      reviewCount,
      moviesWatchedCount,
      isFollowedByCurrentUser,
      watchlistPublic: Boolean(target.publicWatchlist),
      points: gamificationProfile.points,
      currentStreak: gamificationProfile.currentStreak,
      badges: gamificationProfile.badges,
    };
  },

  async getPublicWatchlist(targetUserId) {
    const target = await User.findById(targetUserId);
    if (!target) throw new ApiError('User not found', 404);
    if (!target.publicWatchlist) {
      throw new ApiError("This user's watchlist is private", 403);
    }
    return LibraryItem.find({ userId: String(target._id), type: 'WATCHLIST' }).sort({
      addedAt: -1,
    });
  },

  async getTopReviewers(limit = 10) {
    const allReviews = await Review.find();
    const byUser = new Map();

    for (const r of allReviews) {
      if (!byUser.has(r.userId)) {
        byUser.set(r.userId, []);
      }
      byUser.get(r.userId).push(r);
    }

    const entries = [];
    for (const [userId, reviews] of byUser.entries()) {
      const totalLikesReceived = reviews.reduce(
        (sum, r) => sum + (r.likedByUserIds?.length || 0),
        0
      );
      const sample = reviews[0];
      entries.push({
        userId,
        displayName: sample.userDisplayName,
        profilePictureUrl: sample.userProfilePictureUrl ?? null,
        reviewCount: reviews.length,
        totalLikesReceived,
      });
    }

    entries.sort(
      (a, b) =>
        b.totalLikesReceived - a.totalLikesReceived || b.reviewCount - a.reviewCount
    );
    return entries.slice(0, limit);
  },

  async getTrendingReviews(limit = 10) {
    const reviews = await Review.find({ hidden: false });
    reviews.sort(
      (a, b) =>
        (b.likedByUserIds?.length || 0) - (a.likedByUserIds?.length || 0) ||
        new Date(b.createdAt) - new Date(a.createdAt)
    );

    return reviews.slice(0, limit).map((r) => ({
      id: String(r._id),
      movieId: r.movieId,
      userId: r.userId,
      userDisplayName: r.userDisplayName,
      userProfilePictureUrl: r.userProfilePictureUrl ?? null,
      rating: r.rating,
      text: r.text,
      likeCount: r.likedByUserIds?.length || 0,
      createdAt: r.createdAt,
    }));
  },
};
