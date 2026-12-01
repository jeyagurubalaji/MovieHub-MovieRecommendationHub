import LibraryItem from '../models/LibraryItem.js';

function topEntry(countsMap) {
  let bestKey = null;
  let bestVal = -1;
  for (const [k, v] of countsMap.entries()) {
    if (v > bestVal) {
      bestVal = v;
      bestKey = k;
    }
  }
  return bestKey;
}

export const statsService = {
  async getStatsForUser(userId) {
    const watched = await LibraryItem.find({
      userId: String(userId),
      type: 'WATCHED',
    }).sort({ addedAt: -1 });

    const genreCounts = new Map();
    const actorCounts = new Map();
    const directorCounts = new Map();
    const monthlyCounts = new Map();
    const ratings = [];

    for (const item of watched) {
      for (const g of item.genreNames || []) {
        genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
      }
      for (const a of item.topCastNames || []) {
        actorCounts.set(a, (actorCounts.get(a) || 0) + 1);
      }
      if (item.directorName) {
        directorCounts.set(item.directorName, (directorCounts.get(item.directorName) || 0) + 1);
      }
      if (typeof item.personalRating === 'number') {
        ratings.push(item.personalRating);
      }
      if (item.addedAt) {
        const month = new Date(item.addedAt).toISOString().slice(0, 7);
        monthlyCounts.set(month, (monthlyCounts.get(month) || 0) + 1);
      }
    }

    const averageRatingGiven =
      ratings.length === 0
        ? null
        : Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10;

    const topGenres = [...genreCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([genre, count]) => ({ genre, count }));

    return {
      moviesWatched: watched.length,
      favoriteGenre: topEntry(genreCounts),
      favoriteActor: topEntry(actorCounts),
      favoriteDirector: topEntry(directorCounts),
      averageRatingGiven,
      monthlyWatchCounts: Object.fromEntries(monthlyCounts),
      topGenres,
    };
  },
};
