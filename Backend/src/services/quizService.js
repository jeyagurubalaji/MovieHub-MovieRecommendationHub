import crypto from 'crypto';
import QuizSession from '../models/QuizSession.js';
import { tmdbService } from './tmdbService.js';
import { gamificationService } from './gamificationService.js';
import { ApiError } from '../utils/apiError.js';

const QUESTION_COUNT = 5;

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function fetchMoviePool() {
  const [popular, topRated] = await Promise.all([
    tmdbService.getPopular(1),
    tmdbService.getTopRated(1),
  ]);
  return [...(popular?.results || []), ...(topRated?.results || [])];
}

function buildTriviaQuestion(movie) {
  const title = movie?.title;
  const releaseDate = movie?.release_date || '';
  if (!title || releaseDate.length < 4) return null;

  const year = releaseDate.slice(0, 4);
  const yearInt = Number.parseInt(year, 10);
  if (Number.isNaN(yearInt)) return null;

  const years = new Set([year]);
  while (years.size < 4) {
    const offset = Math.floor(Math.random() * 9) - 4;
    if (offset === 0) continue;
    years.add(String(yearInt + offset));
  }

  const correctId = crypto.randomUUID();
  const options = shuffle([...years]).map((y) => ({
    id: y === year ? correctId : crypto.randomUUID(),
    text: y,
  }));

  return {
    id: crypto.randomUUID(),
    prompt: `What year was "${title}" released?`,
    imageUrl: null,
    options,
    correctOptionId: correctId,
  };
}

function toClient(session) {
  return {
    id: String(session._id),
    type: session.type,
    questions: session.questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      imageUrl: q.imageUrl,
      options: q.options,
    })),
  };
}

export const quizService = {
  async generateTriviaQuiz(userId) {
    const pool = shuffle(await fetchMoviePool());
    const questions = [];

    for (const movie of pool) {
      if (questions.length >= QUESTION_COUNT) break;
      const q = buildTriviaQuestion(movie);
      if (q) questions.push(q);
    }

    const session = await QuizSession.create({
      userId: String(userId),
      type: 'TRIVIA',
      questions,
      createdAt: new Date(),
    });

    return toClient(session);
  },

  async generateGuessTheMovie(userId) {
    const pool = shuffle(await fetchMoviePool());
    const questions = [];

    for (const movie of pool) {
      if (questions.length >= QUESTION_COUNT) break;
      if (!movie?.poster_path || !movie?.title) continue;

      const distractors = shuffle(pool.filter((m) => m.id !== movie.id && m.title)).slice(0, 3);
      if (distractors.length < 3) continue;

      const correctId = crypto.randomUUID();
      const options = shuffle([
        { id: correctId, text: movie.title },
        ...distractors.map((d) => ({ id: crypto.randomUUID(), text: d.title })),
      ]);

      questions.push({
        id: crypto.randomUUID(),
        prompt: 'Which movie is this?',
        imageUrl: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
        options,
        correctOptionId: correctId,
      });
    }

    const session = await QuizSession.create({
      userId: String(userId),
      type: 'GUESS_THE_MOVIE',
      questions,
      createdAt: new Date(),
    });

    return toClient(session);
  },

  async submitAnswers(userId, sessionId, answers = {}) {
    const uid = String(userId);
    const session = await QuizSession.findOne({ _id: sessionId, userId: uid });
    if (!session) {
      throw new ApiError('Quiz session not found or already submitted', 404);
    }

    let correctAnswers = 0;
    const feedback = session.questions.map((q) => {
      const submitted = answers[q.id];
      const correct = q.correctOptionId === submitted;
      if (correct) correctAnswers += 1;
      return {
        questionId: q.id,
        correct,
        correctOptionId: q.correctOptionId,
      };
    });

    await gamificationService.onQuizCompleted(uid, correctAnswers, session.questions.length);
    await QuizSession.deleteOne({ _id: sessionId });

    return {
      correctAnswers,
      totalQuestions: session.questions.length,
      pointsAwarded: correctAnswers * 10,
      feedback,
    };
  },
};
