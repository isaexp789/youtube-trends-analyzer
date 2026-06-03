import { describe, expect, it } from 'vitest';
import {
  calculateEngagementRate,
  formatCount,
  formatRelativeTime,
  getPublishedAfter,
  filterDisplayableVideos,
  filterChineseOrEnglishTitleVideos,
  hasChineseOrEnglishTitle,
  isGamingVideo,
  isShortsVideo,
  normalizeVideo,
  parseIsoDurationSeconds,
  sortVideos,
  summarizeChannelStats,
} from '../src/lib/videoMetrics.js';

const baseVideo = {
  id: 'abc123',
  snippet: {
    title: 'AI tools explained',
    channelTitle: 'Future Lab',
    channelId: 'channel-1',
    publishedAt: '2026-05-20T00:00:00Z',
    categoryId: '28',
    thumbnails: { high: { url: 'https://img.example/high.jpg' } },
  },
  statistics: {
    viewCount: '100000',
    likeCount: '5000',
    commentCount: '750',
  },
};

describe('video metrics helpers', () => {
  it('formats large counts into readable compact labels', () => {
    expect(formatCount(1234)).toBe('1.2K');
    expect(formatCount('2500000')).toBe('2.5M');
    expect(formatCount(undefined)).toBe('0');
  });

  it('calculates likes/views engagement rate safely', () => {
    expect(calculateEngagementRate(5000, 100000)).toBe(5);
    expect(calculateEngagementRate(10, 0)).toBe(0);
  });

  it('formats relative time in days and hours', () => {
    const now = new Date('2026-05-22T12:00:00Z');
    expect(formatRelativeTime('2026-05-20T12:00:00Z', now)).toBe('2 days ago');
    expect(formatRelativeTime('2026-05-22T09:00:00Z', now)).toBe('3 hours ago');
  });

  it('converts time ranges into publishedAfter timestamps', () => {
    const now = new Date('2026-05-31T00:00:00Z');
    expect(getPublishedAfter('7d', now)).toBe('2026-05-24T00:00:00.000Z');
    expect(getPublishedAfter('30d', now)).toBe('2026-05-01T00:00:00.000Z');
  });

  it('sorts videos by views, comments, engagement, and published time', () => {
    const videos = [
      { id: 'a', views: 10, comments: 5, engagementRate: 1, publishedAt: '2026-05-01T00:00:00Z' },
      { id: 'b', views: 30, comments: 1, engagementRate: 3, publishedAt: '2026-05-03T00:00:00Z' },
      { id: 'c', views: 20, comments: 9, engagementRate: 2, publishedAt: '2026-05-02T00:00:00Z' },
    ];
    expect(sortVideos(videos, 'views').map((video) => video.id)).toEqual(['b', 'c', 'a']);
    expect(sortVideos(videos, 'comments').map((video) => video.id)).toEqual(['c', 'a', 'b']);
    expect(sortVideos(videos, 'engagementRate').map((video) => video.id)).toEqual(['b', 'c', 'a']);
    expect(sortVideos(videos, 'publishedAt').map((video) => video.id)).toEqual(['b', 'c', 'a']);
  });

  it('keeps Chinese and English titles while removing other-language titles', () => {
    expect(hasChineseOrEnglishTitle('How AI changes retail operations')).toBe(true);
    expect(hasChineseOrEnglishTitle('台灣 AI 應用案例解析')).toBe(true);
    expect(hasChineseOrEnglishTitle('AI 企業轉型 Roadmap 2026')).toBe(true);
    expect(hasChineseOrEnglishTitle('한국 인기 음악 모음')).toBe(false);
    expect(hasChineseOrEnglishTitle('日本で話題の動画')).toBe(false);
    expect(hasChineseOrEnglishTitle('Bengal Election Result LIVE | গণনার শুরুতেই কে এগিয়ে')).toBe(false);
    expect(hasChineseOrEnglishTitle('ভারতে গরু কিনছেনা মুসলিমরা | Indian Cow')).toBe(false);
    expect(hasChineseOrEnglishTitle('Breaking: Ελληνικά νέα today')).toBe(false);
    expect(hasChineseOrEnglishTitle('🔥🔥 2026 #1')).toBe(false);
  });

  it('filters a video list to only Chinese or English titles', () => {
    const videos = [
      { id: 'english', title: 'Top AI tools for founders' },
      { id: 'chinese', title: '生成式 AI 最新趨勢' },
      { id: 'korean', title: '한국 뉴스 업데이트' },
      { id: 'japanese', title: '今日のニュースまとめ' },
      { id: 'bengali', title: 'Bengal Election Result LIVE | গণনার শুরুতেই কে এগিয়ে' },
      { id: 'empty', title: '' },
    ];

    expect(filterChineseOrEnglishTitleVideos(videos).map((video) => video.id)).toEqual(['english', 'chinese']);
  });

  it('parses ISO 8601 video durations into seconds', () => {
    expect(parseIsoDurationSeconds('PT59S')).toBe(59);
    expect(parseIsoDurationSeconds('PT1M')).toBe(60);
    expect(parseIsoDurationSeconds('PT1M1S')).toBe(61);
    expect(parseIsoDurationSeconds('PT1H2M3S')).toBe(3723);
    expect(parseIsoDurationSeconds(undefined)).toBe(0);
  });

  it('identifies shorts by duration or shorts title markers', () => {
    expect(isShortsVideo({ title: 'Quick AI tip', durationSeconds: 59 })).toBe(true);
    expect(isShortsVideo({ title: 'Quick AI tip #shorts', durationSeconds: 180 })).toBe(true);
    expect(isShortsVideo({ title: 'Full AI tutorial', durationSeconds: 61 })).toBe(false);
  });

  it('identifies gaming videos by YouTube category ID or category label', () => {
    expect(isGamingVideo({ categoryId: '20', category: 'Gaming' })).toBe(true);
    expect(isGamingVideo({ categoryId: '28', category: 'Science & Technology' })).toBe(false);
  });

  it('filters out non Chinese/English titles, shorts, and gaming videos together', () => {
    const videos = [
      { id: 'long-en', title: 'Top AI tools for founders', durationSeconds: 120, categoryId: '28', category: 'Science & Technology' },
      { id: 'long-zh', title: '生成式 AI 最新趨勢', durationSeconds: 300, categoryId: '25', category: 'News & Politics' },
      { id: 'short-en', title: 'AI in 30 seconds', durationSeconds: 30, categoryId: '28', category: 'Science & Technology' },
      { id: 'short-tag', title: 'AI productivity #shorts', durationSeconds: 200, categoryId: '28', category: 'Science & Technology' },
      { id: 'gaming', title: 'Top game trailer analysis', durationSeconds: 600, categoryId: '20', category: 'Gaming' },
      { id: 'foreign', title: 'Bengal Election Result LIVE | গণনার শুরুতেই কে এগিয়ে', durationSeconds: 600, categoryId: '25', category: 'News & Politics' },
    ];

    expect(filterDisplayableVideos(videos).map((video) => video.id)).toEqual(['long-en', 'long-zh']);
  });

  it('normalizes YouTube API video items into card-ready data', () => {
    const video = normalizeVideo(baseVideo, { categoryMap: { '28': 'Science & Technology' } });
    expect(video).toMatchObject({
      id: 'abc123',
      title: 'AI tools explained',
      channelTitle: 'Future Lab',
      views: 100000,
      likes: 5000,
      comments: 750,
      category: 'Science & Technology',
      engagementRate: 5,
      url: 'https://www.youtube.com/watch?v=abc123',
    });
  });

  it('summarizes channel performance and identifies top video', () => {
    const videos = [
      normalizeVideo(baseVideo),
      normalizeVideo({
        ...baseVideo,
        id: 'def456',
        snippet: { ...baseVideo.snippet, title: 'Lower viewed video' },
        statistics: { viewCount: '50000', likeCount: '4000', commentCount: '100' },
      }),
    ];

    const summary = summarizeChannelStats(videos);
    expect(summary.videoCount).toBe(2);
    expect(summary.averageViews).toBe(75000);
    expect(summary.totalViews).toBe(150000);
    expect(summary.topVideo.title).toBe('AI tools explained');
  });
});
