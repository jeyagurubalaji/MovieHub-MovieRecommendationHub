import { Router } from 'express';
import { aiServiceClient } from '../services/aiServiceClient.js';
import { asyncHandler } from '../utils/apiError.js';

const router = Router();

router.get(
  '/:movieId/similar',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page || 1);
    const type = req.query.type || 'movie';
    res.json(
      await aiServiceClient.get(`/recommendations/${req.params.movieId}/similar`, { page, type })
    );
  })
);

router.get(
  '/:movieId/same-director',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page || 1);
    const type = req.query.type || 'movie';
    res.json(
      await aiServiceClient.get(`/recommendations/${req.params.movieId}/same-director`, {
        page,
        type,
      })
    );
  })
);

router.get(
  '/:movieId/same-actor',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page || 1);
    const type = req.query.type || 'movie';
    res.json(
      await aiServiceClient.get(`/recommendations/${req.params.movieId}/same-actor`, { page, type })
    );
  })
);

router.get(
  '/:movieId/same-genre',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page || 1);
    const type = req.query.type || 'movie';
    res.json(
      await aiServiceClient.get(`/recommendations/${req.params.movieId}/same-genre`, { page, type })
    );
  })
);

router.get(
  '/:movieId/because-you-watched',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page || 1);
    const type = req.query.type || 'movie';
    res.json(
      await aiServiceClient.get(`/recommendations/${req.params.movieId}/because-you-watched`, {
        page,
        type,
      })
    );
  })
);

router.post(
  '/personalized',
  asyncHandler(async (req, res) => {
    res.json(await aiServiceClient.post('/recommendations/personalized', req.body));
  })
);

router.get(
  '/trending-in/:region',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page || 1);
    res.json(
      await aiServiceClient.get(`/recommendations/trending-in/${req.params.region}`, { page })
    );
  })
);

export default router;
