import { CATEGORY_MAP } from '../constants/options.js';
import { filterDisplayableVideos, getPublishedAfter, normalizeVideo, sortVideos } from './videoMetrics.js';

const API_BASE = 'https://www.googleapis.com/youtube/v3';
const DEFAULT_SEARCH_WINDOW = '30d';
const CACHE_VERSION = 'daily-ranked-dashboard-v3';
const DASHBOARD_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function getApiKey() {
  return import.meta.env.VITE_YOUTUBE_API_KEY;
}

function ensureApiKey() {
  const key = getApiKey();
  if (!key || key === 'your_youtube_api_key_here') {
    throw new Error('Missing YouTube API key. Add VITE_YOUTUBE_API_KEY to your .env file.');
  }
  return key;
}

async function youtubeFetch(path, params = {}) {
  const key = ensureApiKey();
  const url = new URL(`${API_BASE}/${path}`);
  Object.entries({ ...params, key }).forEach(([name, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(name, value);
  });

  const response = await fetch(url);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload?.error?.message ?? `YouTube API request failed (${response.status})`;
    throw new Error(message);
  }

  return payload;
}

export async function fetchDashboardSections({ sections, region = 'TW', sortBy = 'views', maxResultsPerSection = 10 } = {}) {
  const results = [];

  for (const section of sections) {
    const cacheKey = `dashboard:${CACHE_VERSION}:${section.key}:${region}:${sortBy}:${maxResultsPerSection}`;
    const cached = readSessionCache(cacheKey);
    if (cached) {
      results.push({ ...section, videos: cached, cached: true });
      continue;
    }

    try {
      const videos = await searchRankedVideos({
        categoryId: section.categoryId,
        query: section.query,
        region,
        sortBy,
        maxResults: Math.min(25, maxResultsPerSection * 3),
      });
      const rankedVideos = videos.slice(0, maxResultsPerSection);
      writeSessionCache(cacheKey, rankedVideos);
      results.push({ ...section, videos: rankedVideos });
    } catch (error) {
      results.push({ ...section, videos: [], error: error.message });
    }
  }

  return results;
}

async function searchRankedVideos({ query = '', categoryId = '', region = 'TW', sortBy = 'views', maxResults = 25 } = {}) {
  const searchPayload = await youtubeFetch('search', {
    part: 'snippet',
    q: query,
    type: 'video',
    order: sortBy === 'publishedAt' ? 'date' : 'viewCount',
    publishedAfter: getPublishedAfter(DEFAULT_SEARCH_WINDOW),
    regionCode: region === 'GLOBAL' ? undefined : region,
    videoCategoryId: categoryId,
    maxResults,
    safeSearch: 'none',
  });

  const ids = searchPayload.items.map((item) => item.id.videoId).filter(Boolean);
  return fetchVideosByIds(ids, sortBy);
}

async function fetchVideosByIds(ids, sortBy = 'views') {
  if (!ids.length) return [];
  const payload = await youtubeFetch('videos', {
    part: 'snippet,statistics,contentDetails',
    id: ids.join(','),
    maxResults: ids.length,
  });

  return sortVideos(
    filterDisplayableVideos(payload.items.map((item) => normalizeVideo(item, { categoryMap: CATEGORY_MAP }))),
    sortBy,
  );
}

function readSessionCache(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp > DASHBOARD_CACHE_TTL_MS) return null;
    return parsed.value;
  } catch {
    return null;
  }
}

function writeSessionCache(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), value }));
  } catch {
    // Cache is a convenience only; ignore storage failures.
  }
}
