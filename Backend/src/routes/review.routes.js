import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { reviewService } from '../services/reviewService.js';
import { asyncHandler } from '../utils/apiError.js';
import { serializeReview } from '../utils/serializers.js';

const router = Router();

router.get(
  '/movie/:movieId',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const reviews = await reviewService.getReviewsForMovie(req.params.movieId);
    const currentUserId = req.user?._id || null;
    res.json(reviews.map((r) => serializeReview(r, currentUserId)));
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const review = await reviewService.createReview(req.user, req.body);
    res.status(201).json(serializeReview(review, req.user._id));
  })
);

router.post(
  '/:id/like',
  requireAuth,
  asyncHandler(async (req, res) => {
    const review = await reviewService.toggleLike(req.params.id, req.user._id);
    res.json(serializeReview(review, req.user._id));
  })
);

router.post(
  '/:id/reply',
  requireAuth,
  asyncHandler(async (req, res) => {
    const review = await reviewService.addReply(req.params.id, req.user, req.body);
    res.json(serializeReview(review, req.user._id));
  })
);

router.post(
  '/:id/report',
  requireAuth,
  asyncHandler(async (req, res) => {
    await reviewService.reportReview(req.params.id, req.user._id);
    res.json({ message: 'Review reported. Thanks for helping keep MovieTime clean.' });
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    await reviewService.deleteReview(req.params.id, req.user);
    res.status(204).send();
  })
);

export default router;
