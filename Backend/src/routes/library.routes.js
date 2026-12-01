import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { libraryService } from '../services/libraryService.js';
import { asyncHandler } from '../utils/apiError.js';
import { serializeLibraryItem } from '../utils/serializers.js';

const router = Router();

router.use(requireAuth);

// Favorites
router.get(
  '/favorites',
  asyncHandler(async (req, res) => {
    const items = await libraryService.list(req.user._id, 'FAVORITE');
    res.json(items.map(serializeLibraryItem));
  })
);

router.post(
  '/favorites',
  asyncHandler(async (req, res) => {
    const item = await libraryService.add(req.user._id, 'FAVORITE', req.body);
    res.status(201).json(serializeLibraryItem(item));
  })
);

router.delete(
  '/favorites/:movieId',
  asyncHandler(async (req, res) => {
    await libraryService.remove(req.user._id, 'FAVORITE', req.params.movieId);
    res.status(204).send();
  })
);

// Watchlist
router.get(
  '/watchlist',
  asyncHandler(async (req, res) => {
    const items = await libraryService.list(req.user._id, 'WATCHLIST');
    res.json(items.map(serializeLibraryItem));
  })
);

router.post(
  '/watchlist',
  asyncHandler(async (req, res) => {
    const item = await libraryService.add(req.user._id, 'WATCHLIST', req.body);
    res.status(201).json(serializeLibraryItem(item));
  })
);

router.delete(
  '/watchlist/:movieId',
  asyncHandler(async (req, res) => {
    await libraryService.remove(req.user._id, 'WATCHLIST', req.params.movieId);
    res.status(204).send();
  })
);

// Watched
router.get(
  '/watched',
  asyncHandler(async (req, res) => {
    const items = await libraryService.list(req.user._id, 'WATCHED');
    res.json(items.map(serializeLibraryItem));
  })
);

router.post(
  '/watched',
  asyncHandler(async (req, res) => {
    const item = await libraryService.markWatched(req.user._id, req.body);
    res.status(201).json(serializeLibraryItem(item));
  })
);

router.delete(
  '/watched/:movieId',
  asyncHandler(async (req, res) => {
    await libraryService.remove(req.user._id, 'WATCHED', req.params.movieId);
    res.status(204).send();
  })
);

// Hidden
router.get(
  '/hidden',
  asyncHandler(async (req, res) => {
    const items = await libraryService.list(req.user._id, 'HIDDEN');
    res.json(items.map(serializeLibraryItem));
  })
);

router.post(
  '/hidden',
  asyncHandler(async (req, res) => {
    const item = await libraryService.add(req.user._id, 'HIDDEN', req.body);
    res.status(201).json(serializeLibraryItem(item));
  })
);

router.delete(
  '/hidden/:movieId',
  asyncHandler(async (req, res) => {
    await libraryService.remove(req.user._id, 'HIDDEN', req.params.movieId);
    res.status(204).send();
  })
);

// Recently viewed
router.get(
  '/recently-viewed',
  asyncHandler(async (req, res) => {
    const items = await libraryService.list(req.user._id, 'RECENTLY_VIEWED');
    res.json(items.map(serializeLibraryItem));
  })
);

router.post(
  '/recently-viewed',
  asyncHandler(async (req, res) => {
    await libraryService.trackRecentlyViewed(req.user._id, req.body);
    res.status(204).send();
  })
);

// Continue watching
router.get(
  '/continue-watching',
  asyncHandler(async (req, res) => {
    const items = await libraryService.list(req.user._id, 'CONTINUE_WATCHING');
    res.json(items.map(serializeLibraryItem));
  })
);

router.put(
  '/continue-watching',
  asyncHandler(async (req, res) => {
    const item = await libraryService.updateProgress(req.user._id, req.body);
    res.json(serializeLibraryItem(item));
  })
);

router.delete(
  '/continue-watching/:movieId',
  asyncHandler(async (req, res) => {
    await libraryService.remove(req.user._id, 'CONTINUE_WATCHING', req.params.movieId);
    res.status(204).send();
  })
);

// Status
router.get(
  '/status/:movieId',
  asyncHandler(async (req, res) => {
    const movieId = req.params.movieId;
    const [isFavorite, isInWatchlist, isWatched, isHidden] = await Promise.all([
      libraryService.isInList(req.user._id, 'FAVORITE', movieId),
      libraryService.isInList(req.user._id, 'WATCHLIST', movieId),
      libraryService.isInList(req.user._id, 'WATCHED', movieId),
      libraryService.isInList(req.user._id, 'HIDDEN', movieId),
    ]);
    res.json({ isFavorite, isInWatchlist, isWatched, isHidden });
  })
);

export default router;
