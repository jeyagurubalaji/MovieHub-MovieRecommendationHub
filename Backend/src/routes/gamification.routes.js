import { Router } from 'express';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { gamificationService } from '../services/gamificationService.js';
import { quizService } from '../services/quizService.js';
import { asyncHandler } from '../utils/apiError.js';

const router = Router();

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const profile = await gamificationService.getOrCreateProfile(req.user._id);
    res.json({
      id: String(profile._id),
      userId: profile.userId,
      points: profile.points,
      currentStreak: profile.currentStreak,
      longestStreak: profile.longestStreak,
      lastCheckInDate: profile.lastCheckInDate,
      badges: profile.badges,
    });
  })
);

router.get(
  '/leaderboard',
  asyncHandler(async (req, res) => {
    const limit = Number(req.query.limit || 20);
    const profiles = await gamificationService.getLeaderboard(limit);
    const userIds = profiles.map((p) => p.userId);
    const users = await User.find({ _id: { $in: userIds } });
    const usersById = new Map(users.map((u) => [String(u._id), u]));

    res.json(
      profiles.map((p) => {
        const u = usersById.get(p.userId);
        return {
          userId: p.userId,
          displayName: u ? u.displayName : 'Unknown',
          profilePictureUrl: u ? u.profilePictureUrl : null,
          points: p.points,
          currentStreak: p.currentStreak,
          badgeCount: (p.badges || []).length,
        };
      })
    );
  })
);

// Quiz routes (mounted under /api/gamification/quiz)
router.post(
  '/quiz/trivia',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await quizService.generateTriviaQuiz(req.user._id));
  })
);

router.post(
  '/quiz/guess-the-movie',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await quizService.generateGuessTheMovie(req.user._id));
  })
);

router.post(
  '/quiz/:sessionId/submit',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await quizService.submitAnswers(req.user._id, req.params.sessionId, req.body));
  })
);

export default router;
