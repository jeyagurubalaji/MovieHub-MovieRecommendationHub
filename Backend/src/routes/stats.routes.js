import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { statsService } from '../services/statsService.js';
import { asyncHandler } from '../utils/apiError.js';

const router = Router();

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await statsService.getStatsForUser(req.user._id));
  })
);

export default router;
