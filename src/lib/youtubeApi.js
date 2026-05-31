import { CATEGORY_MAP } from '../constants/options.js';
import { normalizeVideo, summarizeChannelStats } from './videoMetrics.js';

const API_BASE = 'https://www.googleapis.com/youtube/v3';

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

  return payload.items.map((item) => normalizeVideo(item, { categoryMap: CATEGORY_MAP }));
}

export async function searchViralVideos({ query, sortBy = 'views', maxResults = 24 } = {}) {
  if (!query?.trim()) return [];

  const searchPayload = await youtubeFetch('search', {
    part: 'snippet',
    q: query.trim(),
    type: 'video',
    order: sortBy === 'publishedAt' ? 'date' : 'viewCount',
    publishedAfter: sortBy === 'publishedAt' ? undefined : recentIsoDate(180),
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

  return sortVideos(payload.items.map((item) => normalizeVideo(item, { categoryMap: CATEGORY_MAP })), sortBy);
}

export async function analyzeChannel(input, { maxResults = 18 } = {}) {
  if (!input?.trim()) throw new Error('Please enter a channel name, ID, handle, or URL.');
  const channel = await resolveChannel(input.trim());

  const searchPayload = await youtubeFetch('search', {
    part: 'snippet',
    channelId: channel.id,
    type: 'video',
    order: 'date',
    maxResults,
  });

  const ids = searchPayload.items.map((item) => item.id.videoId).filter(Boolean);
  const videos = await fetchVideosByIds(ids, 'views');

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

function sortVideos(videos, sortBy) {
  return [...videos].sort((a, b) => {
    if (sortBy === 'publishedAt') return new Date(b.publishedAt) - new Date(a.publishedAt);
    return (b[sortBy] ?? 0) - (a[sortBy] ?? 0);
  });
}

function recentIsoDate(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}
