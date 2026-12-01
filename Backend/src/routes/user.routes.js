import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/apiError.js';
import { serializeUser } from '../utils/serializers.js';

const router = Router();

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(serializeUser(req.user));
  })
);

router.patch(
  '/me/theme',
  requireAuth,
  asyncHandler(async (req, res) => {
    req.user.darkMode = req.body.darkMode ?? true;
    await req.user.save();
    res.json(serializeUser(req.user));
  })
);

router.patch(
  '/me/profile-picture',
  requireAuth,
  asyncHandler(async (req, res) => {
    req.user.profilePictureUrl = req.body.profilePictureUrl ?? null;
    await req.user.save();
    res.json(serializeUser(req.user));
  })
);

router.patch(
  '/me/display-name',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (req.body.displayName) {
      req.user.displayName = req.body.displayName;
      await req.user.save();
    }
    res.json(serializeUser(req.user));
  })
);

router.patch(
  '/me/bio',
  requireAuth,
  asyncHandler(async (req, res) => {
    req.user.bio = req.body.bio ?? null;
    await req.user.save();
    res.json(serializeUser(req.user));
  })
);

router.patch(
  '/me/privacy',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (typeof req.body.publicProfile === 'boolean') {
      req.user.publicProfile = req.body.publicProfile;
    }
    if (typeof req.body.publicWatchlist === 'boolean') {
      req.user.publicWatchlist = req.body.publicWatchlist;
    }
    await req.user.save();
    res.json(serializeUser(req.user));
  })
);

router.patch(
  '/me/accessibility',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (typeof req.body.language === 'string') {
      req.user.language = req.body.language;
    }
    if (typeof req.body.highContrastMode === 'boolean') {
      req.user.highContrastMode = req.body.highContrastMode;
    }
    if (typeof req.body.fontSizeScale === 'string') {
      req.user.fontSizeScale = req.body.fontSizeScale;
    }
    await req.user.save();
    res.json(serializeUser(req.user));
  })
);

export default router;
