import GamificationProfile from '../models/GamificationProfile.js';

const DAILY_CHECK_IN_POINTS = 2;
const WATCHED_POINTS = 5;
const REVIEW_POINTS = 10;
const QUIZ_CORRECT_ANSWER_POINTS = 10;
const WEEK_STREAK_BONUS = 20;
const MONTH_STREAK_BONUS = 100;

function todayDateStr() {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(dateStrA, dateStrB) {
  const a = Date.parse(`${dateStrA}T00:00:00Z`);
  const b = Date.parse(`${dateStrB}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
}

function awardBadge(profile, id, name, description, icon) {
  const exists = profile.badges.some((b) => b.id === id);
  if (!exists) {
    profile.badges.push({ id, name, description, icon, earnedAt: new Date() });
  }
}

export const gamificationService = {
  async getOrCreateProfile(userId) {
    const uid = String(userId);
    let profile = await GamificationProfile.findOne({ userId: uid });
    if (!profile) {
      profile = await GamificationProfile.create({ userId: uid });
    }
    return profile;
  },

  async checkIn(userId) {
    const profile = await this.getOrCreateProfile(userId);
    const today = todayDateStr();

    if (profile.lastCheckInDate === today) {
      return profile;
    }

    const isConsecutive =
      profile.lastCheckInDate !== null && daysBetween(profile.lastCheckInDate, today) === 1;

    profile.currentStreak = isConsecutive ? profile.currentStreak + 1 : 1;
    profile.longestStreak = Math.max(profile.longestStreak, profile.currentStreak);
    profile.lastCheckInDate = today;
    profile.points += DAILY_CHECK_IN_POINTS;

    if (profile.currentStreak === 7) {
      profile.points += WEEK_STREAK_BONUS;
      awardBadge(profile, 'week_streak', 'Weekly Regular', '7-day login streak', '🔥');
    }
    if (profile.currentStreak === 30) {
      profile.points += MONTH_STREAK_BONUS;
      awardBadge(profile, 'month_streak', 'Dedicated Viewer', '30-day login streak', '🏆');
    }

    await profile.save();
    return profile;
  },

  async onMovieWatched(userId, totalWatchedCount) {
    const profile = await this.getOrCreateProfile(userId);
    profile.points += WATCHED_POINTS;

    if (totalWatchedCount === 1) {
      awardBadge(profile, 'first_watch', 'First Watch', 'Marked your first movie watched', '🎬');
    }
    if (totalWatchedCount === 10) {
      awardBadge(profile, 'movie_buff', 'Movie Buff', 'Watched 10 movies', '🍿');
    }
    if (totalWatchedCount === 50) {
      awardBadge(profile, 'cinephile', 'Cinephile', 'Watched 50 movies', '🎞️');
    }
    if (totalWatchedCount === 100) {
      awardBadge(profile, 'century_club', 'Century Club', 'Watched 100 movies', '💯');
    }

    await profile.save();
  },

  async onReviewWritten(userId, totalReviewCount) {
    const profile = await this.getOrCreateProfile(userId);
    profile.points += REVIEW_POINTS;

    if (totalReviewCount === 1) {
      awardBadge(profile, 'first_review', "Critic's Debut", 'Wrote your first review', '✍️');
    }
    if (totalReviewCount === 10) {
      awardBadge(profile, 'prolific_critic', 'Prolific Critic', 'Wrote 10 reviews', '📝');
    }

    await profile.save();
  },

  async onFollowedSomeone(userId, totalFollowingCount) {
    const profile = await this.getOrCreateProfile(userId);
    if (totalFollowingCount === 5) {
      awardBadge(profile, 'social_butterfly', 'Social Butterfly', 'Followed 5 people', '🦋');
      await profile.save();
    }
  },

  async onQuizCompleted(userId, correctAnswers, totalQuestions) {
    const profile = await this.getOrCreateProfile(userId);
    profile.points += correctAnswers * QUIZ_CORRECT_ANSWER_POINTS;

    if (totalQuestions > 0 && correctAnswers === totalQuestions) {
      awardBadge(profile, 'quiz_whiz', 'Quiz Whiz', 'Got a perfect quiz score', '🧠');
    }

    await profile.save();
  },

  async getLeaderboard(limit = 20) {
    return GamificationProfile.find().sort({ points: -1 }).limit(limit);
  },
};
