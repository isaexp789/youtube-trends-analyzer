export function toNumber(value) {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
}

export function formatCount(value) {
  const number = toNumber(value);
  if (number >= 1_000_000_000) return `${trimDecimal(number / 1_000_000_000)}B`;
  if (number >= 1_000_000) return `${trimDecimal(number / 1_000_000)}M`;
  if (number >= 1_000) return `${trimDecimal(number / 1_000)}K`;
  return String(number);
}

function trimDecimal(value) {
  return value.toFixed(1).replace(/\.0$/, '');
}

export function calculateEngagementRate(likes, views) {
  const viewCount = toNumber(views);
  if (viewCount <= 0) return 0;
  return Number(((toNumber(likes) / viewCount) * 100).toFixed(2));
}

export function formatRelativeTime(dateString, now = new Date()) {
  const published = new Date(dateString);
  const diffMs = Math.max(0, now.getTime() - published.getTime());
  const minutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) return `${years} ${years === 1 ? 'year' : 'years'} ago`;
  if (months > 0) return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  if (days > 0) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  if (hours > 0) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  if (minutes > 0) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  return 'Just now';
}

export function normalizeVideo(item, options = {}) {
  const id = typeof item.id === 'string' ? item.id : item.id?.videoId;
  const snippet = item.snippet ?? {};
  const statistics = item.statistics ?? {};
  const views = toNumber(statistics.viewCount);
  const likes = toNumber(statistics.likeCount);
  const comments = toNumber(statistics.commentCount);
  const duration = item.contentDetails?.duration ?? '';
  const durationSeconds = parseIsoDurationSeconds(duration);

  return {
    id,
    title: snippet.title ?? 'Untitled video',
    channelTitle: snippet.channelTitle ?? 'Unknown channel',
    channelId: snippet.channelId,
    thumbnail:
      snippet.thumbnails?.maxres?.url ??
      snippet.thumbnails?.standard?.url ??
      snippet.thumbnails?.high?.url ??
      snippet.thumbnails?.medium?.url ??
      snippet.thumbnails?.default?.url ??
      '',
    views,
    likes,
    comments,
    duration,
    durationSeconds,
    publishedAt: snippet.publishedAt,
    publishedDate: snippet.publishedAt ? new Date(snippet.publishedAt).toLocaleDateString() : 'Unknown',
    relativeTime: snippet.publishedAt ? formatRelativeTime(snippet.publishedAt) : 'Unknown',
    categoryId: snippet.categoryId,
    category: options.categoryMap?.[snippet.categoryId] ?? 'Uncategorized',
    engagementRate: calculateEngagementRate(likes, views),
    url: `https://www.youtube.com/watch?v=${id}`,
  };
}

export function getPublishedAfter(timeRange = '30d', now = new Date()) {
  const days = Number(String(timeRange).replace('d', '')) || 30;
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export function hasChineseOrEnglishTitle(title) {
  const text = String(title ?? '').trim();
  if (!text) return false;

  const letters = Array.from(text).filter((character) => /\p{Letter}/u.test(character));
  if (!letters.length) return false;

  return letters.every((character) => /\p{Script=Han}|\p{Script=Latin}/u.test(character));
}

export function filterChineseOrEnglishTitleVideos(videos) {
  return videos.filter((video) => hasChineseOrEnglishTitle(video.title));
}

export function parseIsoDurationSeconds(duration) {
  const match = String(duration ?? '').match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;

  const [, days = 0, hours = 0, minutes = 0, seconds = 0] = match.map((value) => toNumber(value));
  return days * 86_400 + hours * 3_600 + minutes * 60 + seconds;
}

export function isShortsVideo(video) {
  const title = String(video?.title ?? '');
  const durationSeconds = toNumber(video?.durationSeconds);

  return /(^|[\s#])shorts?($|[\s#])/i.test(title) || (durationSeconds > 0 && durationSeconds <= 60);
}

export function isGamingVideo(video) {
  return String(video?.categoryId ?? '') === '20' || /gaming/i.test(String(video?.category ?? ''));
}

export function filterDisplayableVideos(videos) {
  return filterChineseOrEnglishTitleVideos(videos)
    .filter((video) => !isShortsVideo(video))
    .filter((video) => !isGamingVideo(video));
}

export function sortVideos(videos, sortBy = 'views') {
  return [...videos].sort((a, b) => {
    if (sortBy === 'publishedAt') return new Date(b.publishedAt) - new Date(a.publishedAt);
    return (toNumber(b[sortBy]) ?? 0) - (toNumber(a[sortBy]) ?? 0);
  });
}

export function summarizeChannelStats(videos) {
  const totalViews = videos.reduce((sum, video) => sum + toNumber(video.views), 0);
  const totalLikes = videos.reduce((sum, video) => sum + toNumber(video.likes), 0);
  const totalComments = videos.reduce((sum, video) => sum + toNumber(video.comments), 0);
  const topVideo = [...videos].sort((a, b) => b.views - a.views)[0] ?? null;
  const latest = [...videos].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  const publishFrequencyDays = estimatePublishFrequency(latest);

  return {
    videoCount: videos.length,
    totalViews,
    totalLikes,
    totalComments,
    averageViews: videos.length ? Math.round(totalViews / videos.length) : 0,
    averageEngagementRate: videos.length
      ? Number((videos.reduce((sum, video) => sum + video.engagementRate, 0) / videos.length).toFixed(2))
      : 0,
    publishFrequencyDays,
    topVideo,
    topTopics: extractTopTopics(videos),
  };
}

function estimatePublishFrequency(videos) {
  if (videos.length < 2) return null;
  const newest = new Date(videos[0].publishedAt).getTime();
  const oldest = new Date(videos[videos.length - 1].publishedAt).getTime();
  const spanDays = Math.max(1, Math.round((newest - oldest) / 86_400_000));
  return Number((spanDays / (videos.length - 1)).toFixed(1));
}

function extractTopTopics(videos) {
  const stopWords = new Set(['the', 'and', 'for', 'with', 'you', 'your', 'this', 'that', 'from', 'how', 'why', 'what', 'are', 'was', 'will', 'official', 'video']);
  const counts = new Map();
  videos.forEach((video) => {
    video.title
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5\s]/gi, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2 && !stopWords.has(word))
      .forEach((word) => counts.set(word, (counts.get(word) ?? 0) + 1));
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, count]) => ({ label, count }));
}
