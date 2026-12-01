import { Router } from 'express';
import { tmdbService } from '../services/tmdbService.js';
import { asyncHandler } from '../utils/apiError.js';

const router = Router();

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(await tmdbService.getPersonDetails(Number(req.params.id)));
  })
);

export default router;
