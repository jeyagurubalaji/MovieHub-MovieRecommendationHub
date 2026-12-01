import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { socialService } from '../services/socialService.js';
import { asyncHandler } from '../utils/apiError.js';
import { serializeLibraryItem, serializeUser } from '../utils/serializers.js';

const router = Router();

router.post(
  '/social/follow/:userId',
  requireAuth,
  asyncHandler(async (req, res) => {
    await socialService.follow(req.user._id, req.params.userId);
    res.status(200).send();
  })
);

router.delete(
  '/social/follow/:userId',
  requireAuth,
  asyncHandler(async (req, res) => {
    await socialService.unfollow(req.user._id, req.params.userId);
    res.status(204).send();
  })
);

router.get(
  '/social/:userId/followers',
  asyncHandler(async (req, res) => {
    const users = await socialService.getFollowers(req.params.userId);
    res.json(users.map(serializeUser));
  })
);

router.get(
  '/social/:userId/following',
  asyncHandler(async (req, res) => {
    const users = await socialService.getFollowing(req.params.userId);
    res.json(users.map(serializeUser));
  })
);

router.get(
  '/social/top-reviewers',
  asyncHandler(async (req, res) => {
    const limit = Number(req.query.limit || 10);
    res.json(await socialService.getTopReviewers(limit));
  })
);

router.get(
  '/social/trending-reviews',
  asyncHandler(async (req, res) => {
    const limit = Number(req.query.limit || 10);
    res.json(await socialService.getTrendingReviews(limit));
  })
);

router.get(
  '/users/:userId/public-profile',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const profile = await socialService.getPublicProfile(
      req.params.userId,
      req.user?._id || null
    );
    res.json(profile);
  })
);

router.get(
  '/users/:userId/public-watchlist',
  asyncHandler(async (req, res) => {
    const items = await socialService.getPublicWatchlist(req.params.userId);
    res.json(items.map(serializeLibraryItem));
  })
);

export default router;
