import { Router } from 'express';
import { aiServiceClient } from '../services/aiServiceClient.js';
import { asyncHandler } from '../utils/apiError.js';

const router = Router();

router.post(
  '/search-by-description',
  asyncHandler(async (req, res) => {
    res.json(await aiServiceClient.post('/ai/search-by-description', req.body));
  })
);

router.post(
  '/mood',
  asyncHandler(async (req, res) => {
    res.json(await aiServiceClient.post('/ai/mood', req.body));
  })
);

router.post(
  '/chat',
  asyncHandler(async (req, res) => {
    res.json(await aiServiceClient.post('/ai/chat', req.body));
  })
);

router.post(
  '/what-to-watch-tonight',
  asyncHandler(async (req, res) => {
    res.json(await aiServiceClient.post('/ai/what-to-watch-tonight', req.body));
  })
);

router.get(
  '/summarize/:movieId',
  asyncHandler(async (req, res) => {
    const type = req.query.type || 'movie';
    res.json(await aiServiceClient.get(`/ai/summarize/${req.params.movieId}`, { type }));
  })
);

router.post(
  '/spoiler-free-summary',
  asyncHandler(async (req, res) => {
    res.json(await aiServiceClient.post('/ai/spoiler-free-summary', req.body));
  })
);

export default router;
