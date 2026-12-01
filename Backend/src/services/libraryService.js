import LibraryItem from '../models/LibraryItem.js';
import FollowedActor from '../models/FollowedActor.js';
import { tmdbService } from './tmdbService.js';
import { gamificationService } from './gamificationService.js';
import { ApiError } from '../utils/apiError.js';

const RECENTLY_VIEWED_CAP = 30;
const AUTO_FOLLOW_TOP_N_CAST = 2;

async function autoFollowTopCast(userId, movieId) {
  try {
    const credits = await tmdbService.getCredits(movieId);
    const cast = Array.isArray(credits?.cast) ? credits.cast.slice(0, AUTO_FOLLOW_TOP_N_CAST) : [];
    for (const c of cast) {
      if (!c?.id) continue;
      await FollowedActor.updateOne(
        { userId: String(userId), personId: c.id },
        {
          $setOnInsert: {
            userId: String(userId),
            personId: c.id,
            personName: c.name || '',
            addedAt: new Date(),
          },
        },
        { upsert: true }
      );
    }
  } catch {
    // Best-effort auto-follow
  }
}

export const libraryService = {
  async list(userId, type) {
    return LibraryItem.find({ userId: String(userId), type }).sort({ addedAt: -1 });
  },

  async add(userId, type, payload) {
    if (payload?.movieId === undefined || payload?.movieId === null) {
      throw new ApiError('movieId is required', 400);
    }
    const uid = String(userId);
    const movieId = Number(payload.movieId);
    const mediaType = payload.mediaType || 'movie';

    let item = await LibraryItem.findOne({ userId: uid, movieId, type });
    if (!item) {
      item = await LibraryItem.create({
        userId: uid,
        movieId,
        type,
        mediaType,
        title: payload.title ?? null,
        posterPath: payload.posterPath ?? null,
        releaseDate: payload.releaseDate ?? null,
        voteAverage: payload.voteAverage ?? null,
        addedAt: new Date(),
        updatedAt: new Date(),
      });
    }

    if (type === 'FAVORITE') {
      await autoFollowTopCast(uid, movieId);
    }

    return item;
  },

  async remove(userId, type, movieId) {
    await LibraryItem.deleteOne({ userId: String(userId), movieId: Number(movieId), type });
  },

  async isInList(userId, type, movieId) {
    const count = await LibraryItem.countDocuments({
      userId: String(userId),
      movieId: Number(movieId),
      type,
    });
    return count > 0;
  },

  async markWatched(userId, payload) {
    if (payload?.movieId === undefined || payload?.movieId === null) {
      throw new ApiError('movieId is required', 400);
    }
    const uid = String(userId);
    const movieId = Number(payload.movieId);
    const mediaType = payload.mediaType || 'movie';

    const existing = await LibraryItem.findOne({ userId: uid, movieId, type: 'WATCHED' });

    let genreNames = existing?.genreNames || [];
    let directorName = existing?.directorName || null;
    let topCastNames = existing?.topCastNames || [];

    try {
      const movie = await tmdbService.getMovieDetails(movieId, mediaType);
      if (movie && Object.keys(movie).length > 0) {
        if (Array.isArray(movie.genres)) {
          genreNames = movie.genres.map((g) => g.name).filter(Boolean);
        }
        const crew = movie.credits?.crew || [];
        const director = crew.find((c) => c.job === 'Director');
        if (director?.name) {
          directorName = director.name;
        }
        const cast = movie.credits?.cast || [];
        topCastNames = cast.slice(0, 3).map((c) => c.name).filter(Boolean);
      }
    } catch {
      // Enrichment is optional
    }

    await LibraryItem.deleteOne({ userId: uid, movieId, type: 'CONTINUE_WATCHING' });

    const saved = await LibraryItem.findOneAndUpdate(
      { userId: uid, movieId, type: 'WATCHED' },
      {
        $set: {
          mediaType,
          title: payload.title ?? existing?.title ?? null,
          posterPath: payload.posterPath ?? existing?.posterPath ?? null,
          releaseDate: payload.releaseDate ?? existing?.releaseDate ?? null,
          voteAverage: payload.voteAverage ?? existing?.voteAverage ?? null,
          personalRating: payload.personalRating ?? null,
          genreNames,
          directorName,
          topCastNames,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          userId: uid,
          movieId,
          type: 'WATCHED',
          addedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    if (!existing) {
      const totalWatched = await LibraryItem.countDocuments({ userId: uid, type: 'WATCHED' });
      await gamificationService.onMovieWatched(uid, totalWatched);
    }

    return saved;
  },

  async trackRecentlyViewed(userId, payload) {
    if (payload?.movieId === undefined || payload?.movieId === null) {
      throw new ApiError('movieId is required', 400);
    }
    const uid = String(userId);
    const movieId = Number(payload.movieId);
    const mediaType = payload.mediaType || 'movie';

    await LibraryItem.deleteOne({ userId: uid, movieId, type: 'RECENTLY_VIEWED' });
    await LibraryItem.create({
      userId: uid,
      movieId,
      type: 'RECENTLY_VIEWED',
      mediaType,
      title: payload.title ?? null,
      posterPath: payload.posterPath ?? null,
      releaseDate: payload.releaseDate ?? null,
      voteAverage: payload.voteAverage ?? null,
      addedAt: new Date(),
      updatedAt: new Date(),
    });

    const all = await LibraryItem.find({ userId: uid, type: 'RECENTLY_VIEWED' }).sort({
      addedAt: -1,
    });
    if (all.length > RECENTLY_VIEWED_CAP) {
      const overflowIds = all.slice(RECENTLY_VIEWED_CAP).map((doc) => doc._id);
      await LibraryItem.deleteMany({ _id: { $in: overflowIds } });
    }
  },

  async updateProgress(userId, payload) {
    if (payload?.movieId === undefined || payload?.movieId === null) {
      throw new ApiError('movieId is required', 400);
    }
    const uid = String(userId);
    const movieId = Number(payload.movieId);
    const mediaType = payload.mediaType || 'movie';

    return LibraryItem.findOneAndUpdate(
      { userId: uid, movieId, type: 'CONTINUE_WATCHING' },
      {
        $set: {
          mediaType,
          title: payload.title ?? null,
          posterPath: payload.posterPath ?? null,
          progressMinutes: payload.progressMinutes ?? 0,
          totalRuntimeMinutes: payload.totalRuntimeMinutes ?? null,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          userId: uid,
          movieId,
          type: 'CONTINUE_WATCHING',
          addedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );
  },
};
