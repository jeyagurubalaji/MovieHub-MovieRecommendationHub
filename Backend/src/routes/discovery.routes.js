import { Router } from 'express';
import { discoveryService } from '../services/discoveryService.js';
import { asyncHandler } from '../utils/apiError.js';

const router = Router();

router.get(
  '/daily-pick',
  asyncHandler(async (_req, res) => {
    res.json(await discoveryService.getDailyPick());
  })
);

router.get(
  '/random',
  asyncHandler(async (_req, res) => {
    res.json(await discoveryService.getRandomMovie());
  })
);

router.get(
  '/release-calendar',
  asyncHandler(async (req, res) => {
    const now = new Date();
    const year = req.query.year ? Number(req.query.year) : now.getUTCFullYear();
    const month = req.query.month ? Number(req.query.month) : now.getUTCMonth() + 1;
    res.json(await discoveryService.getReleaseCalendar(year, month));
  })
);

router.get(
  '/oscar-winners',
  asyncHandler(async (req, res) => {
    const limit = Number(req.query.limit || 20);
    res.json(await discoveryService.getOscarWinners(limit));
  })
);

router.get(
  '/by-country/:countryCode',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page || 1);
    res.json(await discoveryService.getMoviesByCountry(req.params.countryCode, page));
  })
);

router.get(
  '/holiday/:holiday',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page || 1);
    res.json(await discoveryService.getHolidayCollection(req.params.holiday, page));
  })
);

router.get(
  '/family-friendly',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page || 1);
    res.json(await discoveryService.getFamilyFriendly(page));
  })
);

router.get(
  '/featured',
  asyncHandler(async (_req, res) => {
    const featured = await discoveryService.getFeaturedMovies();
    res.json(
      featured.map((f) => ({
        id: String(f._id),
        movieId: f.movieId,
        title: f.title,
        posterPath: f.posterPath,
        note: f.note,
        addedAt: f.addedAt,
      }))
    );
  })
);

export default router;
