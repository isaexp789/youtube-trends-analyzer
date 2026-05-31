import { describe, expect, it } from 'vitest';
import {
  calculateEngagementRate,
  formatCount,
  formatRelativeTime,
  normalizeVideo,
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
