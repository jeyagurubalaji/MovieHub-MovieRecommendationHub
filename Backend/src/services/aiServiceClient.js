import { env } from '../config/env.js';

export const aiServiceClient = {
  async post(path, body = {}) {
    try {
      const res = await fetch(`${env.aiServiceUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        console.error(`[AiServiceClient] POST ${path} failed with ${res.status}`);
        return {};
      }
      return await res.json();
    } catch (err) {
      console.error(`[AiServiceClient] Communication error (POST ${path}):`, err.message);
      return {};
    }
  },

  async get(path, queryParams = {}) {
    try {
      const url = new URL(`${env.aiServiceUrl}${path}`);
      for (const [k, v] of Object.entries(queryParams)) {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.set(k, String(v));
        }
      }
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        console.error(`[AiServiceClient] GET ${path} failed with ${res.status}`);
        return {};
      }
      return await res.json();
    } catch (err) {
      console.error(`[AiServiceClient] Communication error (GET ${path}):`, err.message);
      return {};
    }
  },
};
