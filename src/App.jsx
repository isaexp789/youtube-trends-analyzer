import { useEffect, useMemo, useState } from 'react';
import { PlayCircle, Search, Sparkles } from 'lucide-react';
import ChannelSummary from './components/ChannelSummary.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';
import VideoGrid from './components/VideoGrid.jsx';
import { CATEGORIES, REGIONS, SORT_OPTIONS } from './constants/options.js';
import { analyzeChannel, fetchTrendingVideos, searchViralVideos } from './lib/youtubeApi.js';

const TABS = [
  { id: 'trending', label: 'Trending by region' },
  { id: 'search', label: 'Viral keyword search' },
  { id: 'category', label: 'Category heatmap' },
  { id: 'channel', label: 'Channel analysis' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('trending');
  const [region, setRegion] = useState('TW');
  const [categoryId, setCategoryId] = useState('');
  const [keyword, setKeyword] = useState('AI news');
  const [sortBy, setSortBy] = useState('views');
  const [channelInput, setChannelInput] = useState('');
  const [videos, setVideos] = useState([]);
  const [channelResult, setChannelResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pageTitle = useMemo(() => TABS.find((tab) => tab.id === activeTab)?.label, [activeTab]);

  useEffect(() => {
    if (activeTab === 'trending') loadTrending({ region, categoryId: '' });
    if (activeTab === 'category') loadTrending({ region, categoryId });
  }, [activeTab, region, categoryId]);

  async function runRequest(callback) {
    setLoading(true);
    setError('');
    try {
      await callback();
    } catch (err) {
      setVideos([]);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function loadTrending(params) {
    setChannelResult(null);
    return runRequest(async () => {
      const data = await fetchTrendingVideos(params);
      setVideos(data);
    });
  }

  function handleSearch(event) {
    event?.preventDefault();
    setActiveTab('search');
    setChannelResult(null);
    return runRequest(async () => {
      const data = await searchViralVideos({ query: keyword, sortBy });
      setVideos(data);
    });
  }

  function handleChannel(event) {
    event?.preventDefault();
    setActiveTab('channel');
    return runRequest(async () => {
      const result = await analyzeChannel(channelInput);
      setChannelResult(result);
      setVideos(result.videos);
    });
  }

  function handleTabChange(tabId) {
    setActiveTab(tabId);
    setError('');
    if (tabId !== 'channel') setChannelResult(null);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="overflow-hidden bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-red-100">
                <PlayCircle size={18} className="text-red-400" /> YouTube Data API v3 MVP
              </div>
              <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">
                YouTube Hot Video Analyzer
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
                Analyze trending videos, viral keyword opportunities, category winners, and channel performance with a modern responsive card wall.
              </p>
            </div>
            <form onSubmit={handleSearch} className="rounded-3xl border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur">
              <label className="text-sm font-bold text-slate-200">Quick viral search</label>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  className="min-h-12 flex-1 rounded-2xl border-0 bg-white px-4 text-slate-950 outline-none ring-2 ring-transparent focus:ring-red-400"
                  placeholder="e.g. AI agent, travel vlog, K-pop"
                />
                <button className="inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-500">
                  <Search size={18} /> Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`rounded-2xl px-4 py-3 text-sm font-bold transition ${
                  activeTab === tab.id ? 'bg-slate-950 text-white shadow-lg' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-4">
            <Field label="Region">
              <select value={region} onChange={(event) => setRegion(event.target.value)} className="input">
                {REGIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Category">
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="input">
                {CATEGORIES.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </Field>

            <form onSubmit={handleSearch} className="lg:col-span-1">
              <Field label="Keyword">
                <input value={keyword} onChange={(event) => setKeyword(event.target.value)} className="input" placeholder="Search keyword" />
              </Field>
            </form>

            <Field label="Sort search by">
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="input">
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
            <form onSubmit={handleChannel} className="flex flex-col gap-3 sm:flex-row">
              <input
                value={channelInput}
                onChange={(event) => setChannelInput(event.target.value)}
                className="input"
                placeholder="Channel name, ID, @handle, or URL"
              />
              <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white hover:bg-red-600">Analyze channel</button>
            </form>
            <button onClick={handleSearch} className="rounded-2xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-500">
              Search viral videos
            </button>
            <button onClick={() => loadTrending({ region, categoryId: activeTab === 'category' ? categoryId : '' })} className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200">
              Refresh trending
            </button>
          </div>
        </section>

        <ErrorBanner message={error} />
        <ChannelSummary result={channelResult} />

        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-red-500">{pageTitle}</p>
            <h2 className="text-2xl font-black text-slate-950">{videos.length ? `${videos.length} videos found` : 'Ready to analyze'}</h2>
          </div>
          <div className="hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm sm:flex">
            <Sparkles size={16} className="text-red-500" /> MVP ready for Vercel / Netlify
          </div>
        </div>

        <VideoGrid videos={videos} loading={loading} />
      </main>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
      {children}
    </label>
  );
}
