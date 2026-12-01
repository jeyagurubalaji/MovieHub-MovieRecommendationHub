import { env } from '../config/env.js';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

async function fetchWithRetry(path, params = {}, retries = 3) {
  const url = new URL(`${env.tmdbBaseUrl}${path}`);
  url.searchParams.set('api_key', env.tmdbApiKey);

  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, String(v));
    }
  }

  let delay = 500;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'MovieTime/1.0 (Express.js)',
          Accept: 'application/json',
        },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      if (attempt === retries) {
        console.error(`[TmdbService] Network error after retries (${path}):`, err.message);
        return {};
      }
      await new Promise((r) => setTimeout(r, delay));
      delay *= 2;
    }
  }
  return {};
}

export const tmdbService = {
  getTrending: (timeWindow = 'week', page = 1) =>
    fetchWithRetry(`/trending/movie/${timeWindow}`, { page }),

  getPopular: (page = 1) => fetchWithRetry('/movie/popular', { page }),

  getNowPlaying: (page = 1) => fetchWithRetry('/movie/now_playing', { page }),

  getUpcoming: (page = 1) => fetchWithRetry('/movie/upcoming', { page }),

  getTopRated: (page = 1) => fetchWithRetry('/movie/top_rated', { page }),

  getMovieDetails: (movieId, type = 'movie') => {
    const endpoint = type === 'tv' ? `/tv/${movieId}` : `/movie/${movieId}`;
    return fetchWithRetry(endpoint, {
      append_to_response: 'credits,videos,similar,recommendations',
    });
  },

  getWatchProviders: (movieId, type = 'movie') => {
    const endpoint = type === 'tv' ? `/tv/${movieId}/watch/providers` : `/movie/${movieId}/watch/providers`;
    return fetchWithRetry(endpoint);
  },

  searchMovies: (query, page = 1) =>
    fetchWithRetry('/search/multi', { query, page }),

  searchPeople: (query, page = 1) =>
    fetchWithRetry('/search/person', { query, page }),

  discoverByGenre: (genreId, page = 1) =>
    fetchWithRetry('/discover/movie', {
      with_genres: genreId,
      sort_by: 'primary_release_date.desc',
      'primary_release_date.lte': todayIso(),
      'vote_count.gte': 10,
      page,
    }),

  discoverByCast: (personId) =>
    fetchWithRetry('/discover/movie', {
      with_cast: personId,
      sort_by: 'primary_release_date.desc',
      'primary_release_date.lte': todayIso(),
    }),

  discoverMovies: ({
    genreId,
    year,
    language,
    minRating,
    minRuntime,
    maxRuntime,
    country,
    sortBy,
    page = 1,
  }) =>
    fetchWithRetry('/discover/movie', {
      page,
      sort_by: sortBy || 'primary_release_date.desc',
      'primary_release_date.lte': todayIso(),
      'vote_count.gte': 10,
      with_genres: genreId,
      primary_release_year: year,
      with_original_language: language,
      'vote_average.gte': minRating,
      'with_runtime.gte': minRuntime,
      'with_runtime.lte': maxRuntime,
      with_origin_country: country,
    }),

  getCredits: (movieId) => fetchWithRetry(`/movie/${movieId}/credits`),

  getPersonDetails: (personId) =>
    fetchWithRetry(`/person/${personId}`, { append_to_response: 'combined_credits' }),

  getGenres: () => fetchWithRetry('/genre/movie/list'),

  searchKeyword: (query) => fetchWithRetry('/search/keyword', { query }),

  discoverByKeyword: (keywordId, page = 1) =>
    fetchWithRetry('/discover/movie', {
      with_keywords: keywordId,
      sort_by: 'primary_release_date.desc',
      'primary_release_date.lte': todayIso(),
      'vote_count.gte': 10,
      page,
    }),

  discoverByCountry: (countryCode, page = 1) =>
    fetchWithRetry('/discover/movie', {
      with_origin_country: countryCode,
      sort_by: 'primary_release_date.desc',
      'primary_release_date.lte': todayIso(),
      'vote_count.gte': 10,
      page,
    }),

  discoverFamilyFriendly: (page = 1) =>
    fetchWithRetry('/discover/movie', {
      certification_country: 'US',
      'certification.lte': 'PG',
      with_genres: '10751,16',
      sort_by: 'primary_release_date.desc',
      'primary_release_date.lte': todayIso(),
      'vote_count.gte': 10,
      page,
    }),

  discoverByDateRange: (fromDate, toDate, page = 1) =>
    fetchWithRetry('/discover/movie', {
      'primary_release_date.gte': fromDate,
      'primary_release_date.lte': toDate,
      sort_by: 'primary_release_date.desc',
      page,
    }),

  discoverByKeywordAndGenre: (keywordId, genreId, page = 1) =>
    fetchWithRetry('/discover/movie', {
      sort_by: 'primary_release_date.desc',
      'primary_release_date.lte': todayIso(),
      'vote_count.gte': 10,
      page,
      with_keywords: keywordId,
      with_genres: genreId,
    }),

  getListDetails: (listId) => fetchWithRetry(`/list/${listId}`),
};
