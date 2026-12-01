import { OSCAR_LIST_IDS } from '../core/oscarWinners.js';
import FeaturedMovie from '../models/FeaturedMovie.js';
import { tmdbService } from './tmdbService.js';

export const discoveryService = {
  async getDailyPick() {
    const popular = await tmdbService.getPopular(1);
    const results = popular?.results || [];
    if (results.length === 0) return null;

    const daysSinceEpoch = Math.floor(Date.now() / 86400000);
    const index = daysSinceEpoch % results.length;
    return results[index];
  },

  async getRandomMovie() {
    const page = Math.floor(Math.random() * 20) + 1;
    const popular = await tmdbService.getPopular(page);
    const results = popular?.results || [];
    if (results.length === 0) return null;

    return results[Math.floor(Math.random() * results.length)];
  },

  async getReleaseCalendar(year, month) {
    const paddedMonth = String(month).padStart(2, '0');
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const from = `${year}-${paddedMonth}-01`;
    const to = `${year}-${paddedMonth}-${String(lastDay).padStart(2, '0')}`;

    const all = [];
    for (let page = 1; page <= 3; page++) {
      const data = await tmdbService.discoverByDateRange(from, to, page);
      if (!data?.results) break;
      all.push(...data.results);
      const totalPages = data.total_pages || 1;
      if (page >= totalPages) break;
    }
    return all;
  },

  async getOscarWinners(limit = 20) {
    const results = [];
    const seenIds = new Set();

    for (const listId of OSCAR_LIST_IDS) {
      if (results.length >= limit) break;
      try {
        const listData = await tmdbService.getListDetails(listId);
        const items = (listData?.items || []).filter((m) => m?.poster_path);
        for (const item of items) {
          if (results.length >= limit) break;
          if (!seenIds.has(item.id)) {
            seenIds.add(item.id);
            results.push(item);
          }
        }
      } catch {
        // Ignore single list failure
      }
    }

    if (results.length === 0) {
      const popular = await tmdbService.getPopular(1);
      return (popular?.results || []).slice(0, limit);
    }

    return results;
  },

  async getMoviesByCountry(countryCode, page = 1) {
    const data = await tmdbService.discoverByCountry(countryCode.toUpperCase(), page);
    return data?.results || [];
  },

  async getHolidayCollection(holiday, page = 1) {
    const normalized = holiday.toLowerCase();
    const keywordMap = {
      christmas: 'christmas',
      holiday: 'christmas',
      halloween: 'halloween',
      valentine: "valentine's day",
      valentines: "valentine's day",
    };
    const keyword = keywordMap[normalized] || holiday;

    const keywordSearch = await tmdbService.searchKeyword(keyword);
    const firstMatch = keywordSearch?.results?.[0];
    if (!firstMatch?.id) return [];

    const data = await tmdbService.discoverByKeyword(firstMatch.id, page);
    return data?.results || [];
  },

  async getFamilyFriendly(page = 1) {
    const data = await tmdbService.discoverFamilyFriendly(page);
    return data?.results || [];
  },

  async getFeaturedMovies() {
    return FeaturedMovie.find().sort({ addedAt: -1 });
  },
};
