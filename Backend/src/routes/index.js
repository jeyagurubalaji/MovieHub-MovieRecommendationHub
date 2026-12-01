import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import movieRoutes from './movie.routes.js';
import searchRoutes from './search.routes.js';
import personRoutes from './person.routes.js';
import discoveryRoutes from './discovery.routes.js';
import libraryRoutes from './library.routes.js';
import reviewRoutes from './review.routes.js';
import socialRoutes from './social.routes.js';
import gamificationRoutes from './gamification.routes.js';
import statsRoutes from './stats.routes.js';
import aiRoutes from './ai.routes.js';
import recommendationRoutes from './recommendation.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/movies', movieRoutes);
router.use('/search', searchRoutes);
router.use('/people', personRoutes);
router.use('/discovery', discoveryRoutes);
router.use('/library', libraryRoutes);
router.use('/reviews', reviewRoutes);
router.use('/gamification', gamificationRoutes);
router.use('/stats', statsRoutes);
router.use('/ai', aiRoutes);
router.use('/recommendations', recommendationRoutes);
// Social routes mount both /api/social/* and /api/users/:userId/public-*
router.use('/', socialRoutes);

export default router;
