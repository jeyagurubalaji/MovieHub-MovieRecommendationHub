import { Router } from 'express';
import { tmdbService } from '../services/tmdbService.js';
import { asyncHandler } from '../utils/apiError.js';

const router = Router();

router.get(
  '/movies',
  asyncHandler(async (req, res) => {
    const query = req.query.query || '';
    const page = Number(req.query.page || 1);
    res.json(await tmdbService.searchMovies(query, page));
  })
);

router.get(
  '/people',
  asyncHandler(async (req, res) => {
    const query = req.query.query || '';
    const page = Number(req.query.page || 1);
    res.json(await tmdbService.searchPeople(query, page));
  })
);

export default router;
