export const REGIONS = [
  { label: 'Global', value: 'GLOBAL' },
  { label: 'Taiwan', value: 'TW' },
  { label: 'United States', value: 'US' },
  { label: 'Korea', value: 'KR' },
  { label: 'United Kingdom', value: 'GB' },
];

export const CATEGORIES = [
  { label: 'All categories', value: '' },
  { label: 'Music', value: '10' },
  { label: 'News', value: '25' },
  { label: 'Entertainment', value: '24' },
  { label: 'Sports', value: '17' },
  { label: 'Tech', value: '28' },
  { label: 'People & Blogs', value: '22' },
];

export const DASHBOARD_CATEGORIES = [
  { key: 'news', label: 'News', categoryId: '25', query: 'news' },
  { key: 'tech', label: 'Tech', categoryId: '28', query: 'technology AI software gadgets' },
  { key: 'people', label: 'People & Blogs', categoryId: '22', query: 'people vlog lifestyle' },
  { key: 'music', label: 'Music', categoryId: '10', query: 'music official' },
  { key: 'film', label: 'Film', categoryId: '1', query: 'film movie trailer cinema' },
  { key: 'tennis', label: 'Tennis: ATP / WTA', categoryId: '17', query: 'ATP WTA tennis highlights' },
  { key: 'baseball', label: 'Baseball: MLB', categoryId: '17', query: 'MLB baseball highlights' },
];

export const TIME_RANGES = [
  { label: 'Last 24 hours', value: '1d' },
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 90 days', value: '90d' },
  { label: 'Last 180 days', value: '180d' },
  { label: 'Last 365 days', value: '365d' },
];

export const CATEGORY_MAP = {
  1: 'Film & Animation',
  2: 'Autos & Vehicles',
  10: 'Music',
  15: 'Pets & Animals',
  17: 'Sports',
  19: 'Travel & Events',
  20: 'Gaming',
  22: 'People & Blogs',
  23: 'Comedy',
  24: 'Entertainment',
  25: 'News & Politics',
  26: 'Howto & Style',
  27: 'Education',
  28: 'Science & Technology',
  29: 'Nonprofits & Activism',
};

export const SORT_OPTIONS = [
  { label: 'Views', value: 'views' },
  { label: 'Likes', value: 'likes' },
  { label: 'Comments', value: 'comments' },
  { label: 'Published time', value: 'publishedAt' },
  { label: 'Engagement rate', value: 'engagementRate' },
];
