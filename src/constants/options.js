export const REGIONS = [
  { label: 'Global', value: 'GLOBAL' },
  { label: 'Taiwan', value: 'TW' },
  { label: 'United States', value: 'US' },
  { label: 'Korea', value: 'KR' },
  { label: 'United Kingdom', value: 'GB' },
];

export const DASHBOARD_CATEGORIES = [
  { key: 'news', label: 'News', categoryId: '25', query: '台灣 國際 news' },
  { key: 'business', label: 'Business', categoryId: '25', query: 'business economy finance markets' },
  { key: 'tech', label: 'Tech', categoryId: '28', query: 'AI technology' },
  { key: 'baseball', label: 'Baseball', categoryId: '17', query: 'MLB baseball' },
  { key: 'tennis', label: 'Tennis', categoryId: '17', query: 'ATP WTA tennis' },
  { key: 'music', label: 'Music', categoryId: '10', query: 'official music' },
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
