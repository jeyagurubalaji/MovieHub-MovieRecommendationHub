import { Router } from 'express';
import { tmdbService } from '../services/tmdbService.js';
import { aiServiceClient } from '../services/aiServiceClient.js';
import { discoveryService } from '../services/discoveryService.js';
import { asyncHandler } from '../utils/apiError.js';

const router = Router();

router.get(
  '/trending',
  asyncHandler(async (req, res) => {
    const window = req.query.window || 'week';
    const page = Number(req.query.page || 1);
    res.json(await tmdbService.getTrending(window, page));
  })
);

router.get(
  '/popular',
  asyncHandler(async (req, res) => {
    res.json(await tmdbService.getPopular(Number(req.query.page || 1)));
  })
);

router.get(
  '/now-playing',
  asyncHandler(async (req, res) => {
    res.json(await tmdbService.getNowPlaying(Number(req.query.page || 1)));
  })
);

router.get(
  '/upcoming',
  asyncHandler(async (req, res) => {
    res.json(await tmdbService.getUpcoming(Number(req.query.page || 1)));
  })
);

router.get(
  '/top-rated',
  asyncHandler(async (req, res) => {
    res.json(await tmdbService.getTopRated(Number(req.query.page || 1)));
  })
);

router.get(
  '/genres',
  asyncHandler(async (_req, res) => {
    res.json(await tmdbService.getGenres());
  })
);

router.get(
  '/discover',
  asyncHandler(async (req, res) => {
    const genreId = Number(req.query.genreId);
    const page = Number(req.query.page || 1);
    res.json(await tmdbService.discoverByGenre(genreId, page));
  })
);

router.get(
  '/filter',
  asyncHandler(async (req, res) => {
    const {
      genreId,
      year,
      language,
      minRating,
      minRuntime,
      maxRuntime,
      country,
      sortBy,
      page,
    } = req.query;
    res.json(
      await tmdbService.discoverMovies({
        genreId: genreId ? Number(genreId) : undefined,
        year: year ? Number(year) : undefined,
        language,
        minRating: minRating ? Number(minRating) : undefined,
        minRuntime: minRuntime ? Number(minRuntime) : undefined,
        maxRuntime: maxRuntime ? Number(maxRuntime) : undefined,
        country,
        sortBy,
        page: page ? Number(page) : 1,
      })
    );
  })
);

router.get(
  '/oscars',
  asyncHandler(async (req, res) => {
    const limit = Number(req.query.limit || 20);
    const results = await discoveryService.getOscarWinners(limit);
    res.json({ results });
  })
);

router.get(
  '/predict-rating',
  asyncHandler(async (req, res) => {
    const {
      voteAverage = '7.0',
      voteCount = '500',
      runtime = '110',
      budget = '0',
      popularity = '20.0',
    } = req.query;

    const data = await aiServiceClient.get('/predict-rating', {
      vote_average: voteAverage,
      vote_count: voteCount,
      runtime,
      budget,
      popularity,
    });
    res.json(data);
  })
);

router.get(
  '/:id/watch/providers',
  asyncHandler(async (req, res) => {
    const type = req.query.type || 'movie';
    res.json(await tmdbService.getWatchProviders(Number(req.params.id), type));
  })
);

router.get(
  '/:id/credits',
  asyncHandler(async (req, res) => {
    res.json(await tmdbService.getCredits(Number(req.params.id)));
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const type = req.query.type || 'movie';
    res.json(await tmdbService.getMovieDetails(Number(req.params.id), type));
  })
);

export default router;
