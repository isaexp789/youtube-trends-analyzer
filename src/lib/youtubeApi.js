import { CATEGORY_MAP } from '../constants/options.js';
import { filterChineseOrEnglishTitleVideos, getPublishedAfter, normalizeVideo, sortVideos, summarizeChannelStats } from './videoMetrics.js';

const API_BASE = 'https://www.googleapis.com/youtube/v3';
const DEFAULT_SEARCH_WINDOW = '30d';
const DEFAULT_CHANNEL_WINDOW = '90d';
const CACHE_VERSION = 'language-filter-v1';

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

export async function fetchTrendingVideos({ region = 'TW', categoryId = '', maxResults = 24 } = {}) {
  const payload = await youtubeFetch('videos', {
    part: 'snippet,statistics,contentDetails',
    chart: 'mostPopular',
    maxResults,
    regionCode: region === 'GLOBAL' ? undefined : region,
    videoCategoryId: categoryId,
  });

  return onlyChineseOrEnglishTitleVideos(payload.items.map((item) => normalizeVideo(item, { categoryMap: CATEGORY_MAP })));
}

export async function searchViralVideos({ query, sortBy = 'views', maxResults = 24 } = {}) {
  if (!query?.trim()) return [];
  return searchVideos({ query: query.trim(), sortBy, maxResults });
}

export async function fetchCategoryViralVideos({ categoryId = '', region = 'TW', sortBy = 'views', query = '', maxResults = 24 } = {}) {
  return searchVideos({ query, categoryId, region, sortBy, maxResults });
}

export async function fetchDashboardSections({ sections, region = 'TW', sortBy = 'views', maxResultsPerSection = 6 } = {}) {
  const results = [];

  for (const section of sections) {
    const cacheKey = `dashboard:${CACHE_VERSION}:${section.key}:${region}:${sortBy}:${maxResultsPerSection}`;
    const cached = readSessionCache(cacheKey);
    if (cached) {
      results.push({ ...section, videos: cached, cached: true });
      continue;
    }

    try {
      const videos = await fetchCategoryViralVideos({
        categoryId: section.categoryId,
        query: section.query,
        region,
        sortBy,
        maxResults: maxResultsPerSection,
      });
      writeSessionCache(cacheKey, videos);
      results.push({ ...section, videos });
    } catch (error) {
      results.push({ ...section, videos: [], error: error.message });
    }
  }

  return results;
}

async function searchVideos({ query = '', categoryId = '', region = 'TW', sortBy = 'views', maxResults = 24 } = {}) {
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

export async function fetchVideosByIds(ids, sortBy = 'views') {
  if (!ids.length) return [];
  const payload = await youtubeFetch('videos', {
    part: 'snippet,statistics,contentDetails',
    id: ids.join(','),
    maxResults: ids.length,
  });

  return sortVideos(onlyChineseOrEnglishTitleVideos(payload.items.map((item) => normalizeVideo(item, { categoryMap: CATEGORY_MAP }))), sortBy);
}

export async function analyzeChannel(input, { maxResults = 24, sortBy = 'views' } = {}) {
  if (!input?.trim()) throw new Error('Please enter a channel name, ID, handle, or URL.');
  const channel = await resolveChannel(input.trim());

  const searchPayload = await youtubeFetch('search', {
    part: 'snippet',
    channelId: channel.id,
    type: 'video',
    order: 'date',
    publishedAfter: getPublishedAfter(DEFAULT_CHANNEL_WINDOW),
    maxResults,
  });

  const ids = searchPayload.items.map((item) => item.id.videoId).filter(Boolean);
  const videos = await fetchVideosByIds(ids, sortBy);

  return {
    channel,
    videos,
    summary: summarizeChannelStats(videos),
  };
}

async function resolveChannel(input) {
  const channelId = extractChannelId(input);
  if (channelId) {
    const payload = await youtubeFetch('channels', {
      part: 'snippet,statistics',
      id: channelId,
    });
    if (payload.items?.[0]) return normalizeChannel(payload.items[0]);
  }

  const handle = extractHandle(input);
  if (handle) {
    const payload = await youtubeFetch('channels', {
      part: 'snippet,statistics',
      forHandle: handle.replace('@', ''),
    });
    if (payload.items?.[0]) return normalizeChannel(payload.items[0]);
  }

  const searchPayload = await youtubeFetch('search', {
    part: 'snippet',
    q: input.replace(/^@/, ''),
    type: 'channel',
    maxResults: 1,
  });
  const resolvedId = searchPayload.items?.[0]?.snippet?.channelId;
  if (!resolvedId) throw new Error('Channel not found. Try a channel ID, @handle, or channel URL.');

  const payload = await youtubeFetch('channels', {
    part: 'snippet,statistics',
    id: resolvedId,
  });
  if (!payload.items?.[0]) throw new Error('Channel not found.');
  return normalizeChannel(payload.items[0]);
}

function normalizeChannel(item) {
  return {
    id: item.id,
    title: item.snippet?.title ?? 'Unknown channel',
    description: item.snippet?.description ?? '',
    thumbnail: item.snippet?.thumbnails?.default?.url ?? '',
    subscriberCount: Number(item.statistics?.subscriberCount ?? 0),
    videoCount: Number(item.statistics?.videoCount ?? 0),
    viewCount: Number(item.statistics?.viewCount ?? 0),
    url: `https://www.youtube.com/channel/${item.id}`,
  };
}

function onlyChineseOrEnglishTitleVideos(videos) {
  return filterChineseOrEnglishTitleVideos(videos);
}

function readSessionCache(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp > 10 * 60 * 1000) return null;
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

function extractChannelId(input) {
  const match = input.match(/(UC[a-zA-Z0-9_-]{20,})/);
  return match?.[1] ?? null;
}

function extractHandle(input) {
  const match = input.match(/@([a-zA-Z0-9._-]+)/);
  if (match) return match[1];
  try {
    const url = new URL(input);
    const handlePart = url.pathname.split('/').find((part) => part.startsWith('@'));
    return handlePart?.replace('@', '') ?? null;
  } catch {
    return null;
  }
}
