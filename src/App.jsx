import { useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, PlayCircle, Search, Sparkles } from 'lucide-react';
import CategorySection from './components/CategorySection.jsx';
import ChannelSummary from './components/ChannelSummary.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';
import VideoGrid from './components/VideoGrid.jsx';
import { CATEGORIES, DASHBOARD_CATEGORIES, REGIONS, SORT_OPTIONS, TIME_RANGES } from './constants/options.js';
import {
  analyzeChannel,
  fetchCategoryViralVideos,
  fetchDashboardSections,
  fetchTrendingVideos,
  searchViralVideos,
} from './lib/youtubeApi.js';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'trending', label: 'Official trending' },
  { id: 'search', label: 'Viral keyword search' },
  { id: 'category', label: 'Category analysis' },
  { id: 'channel', label: 'Channel analysis' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [region, setRegion] = useState('TW');
  const [categoryId, setCategoryId] = useState('25');
  const [keyword, setKeyword] = useState('AI news');
  const [sortBy, setSortBy] = useState('views');
  const [timeRange, setTimeRange] = useState('30d');
  const [channelInput, setChannelInput] = useState('');
  const [videos, setVideos] = useState([]);
  const [dashboardSections, setDashboardSections] = useState([]);
  const [channelResult, setChannelResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [error, setError] = useState('');

  const pageTitle = useMemo(() => TABS.find((tab) => tab.id === activeTab)?.label, [activeTab]);
  const selectedTimeRangeLabel = TIME_RANGES.find((option) => option.value === timeRange)?.label;

  useEffect(() => {
    if (activeTab === 'dashboard') loadDashboard();
    if (activeTab === 'trending') loadTrending({ region, categoryId: '' });
    if (activeTab === 'category') loadCategory();
  }, [activeTab, region, categoryId, sortBy, timeRange]);

  async function runRequest(callback, { dashboard = false } = {}) {
    if (dashboard) setDashboardLoading(true);
    else setLoading(true);
    setError('');
    try {
      await callback();
    } catch (err) {
      if (dashboard) setDashboardSections([]);
      else setVideos([]);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      if (dashboard) setDashboardLoading(false);
      else setLoading(false);
    }
  }

  function loadDashboard() {
    setChannelResult(null);
    return runRequest(
      async () => {
        const data = await fetchDashboardSections({
          sections: DASHBOARD_CATEGORIES,
          region,
          sortBy,
          timeRange,
          maxResultsPerSection: 5,
        });
        setDashboardSections(data);
      },
      { dashboard: true },
    );
  }

  function loadTrending(params) {
    setChannelResult(null);
    return runRequest(async () => {
      const data = await fetchTrendingVideos(params);
      setVideos(data);
    });
  }

  function loadCategory(section) {
    setChannelResult(null);
    if (section) {
      setActiveTab('category');
      setCategoryId(section.categoryId);
    }
    return runRequest(async () => {
      const data = await fetchCategoryViralVideos({
        categoryId: section?.categoryId ?? categoryId,
        query: section?.query ?? '',
        region,
        sortBy,
        timeRange,
      });
      setVideos(data);
    });
  }

  function handleSearch(event) {
    event?.preventDefault();
    setActiveTab('search');
    setChannelResult(null);
    return runRequest(async () => {
      const data = await searchViralVideos({ query: keyword, sortBy, timeRange });
      setVideos(data);
    });
  }

  function handleChannel(event) {
    event?.preventDefault();
    setActiveTab('channel');
    return runRequest(async () => {
      const result = await analyzeChannel(channelInput, { timeRange, sortBy });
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
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-red-100">
                <PlayCircle size={18} className="text-red-400" /> YouTube Data API v3 Analyzer
              </div>
              <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
                YouTube Hot Video Dashboard
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                Compare News, Tech, People & Blogs, Music, Film, ATP/WTA tennis, and MLB baseball by region, time range, and performance metric.
              </p>
            </div>
            <form onSubmit={handleSearch} className="rounded-3xl border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur">
              <label className="text-sm font-bold text-slate-200">Quick viral search</label>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  className="min-h-12 flex-1 rounded-2xl border-0 bg-white px-4 text-slate-950 outline-none ring-2 ring-transparent focus:ring-red-400"
                  placeholder="e.g. AI agent, ATP tennis, MLB highlights"
                />
                <button className="inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-500">
                  <Search size={18} /> Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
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

          <div className="mt-5 grid gap-4 lg:grid-cols-5">
            <Field label="Region">
              <select value={region} onChange={(event) => setRegion(event.target.value)} className="input">
                {REGIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </Field>

            <Field label="Time range">
              <select value={timeRange} onChange={(event) => setTimeRange(event.target.value)} className="input">
                {TIME_RANGES.map((option) => (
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

            <Field label="Keyword">
              <input value={keyword} onChange={(event) => setKeyword(event.target.value)} className="input" placeholder="Search keyword" />
            </Field>

            <Field label="Sort by">
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="input">
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto_auto_auto]">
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
            <button onClick={() => loadCategory()} className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200">
              Analyze category
            </button>
            <button onClick={() => loadTrending({ region, categoryId: '' })} className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200">
              Official trending
            </button>
          </div>
        </section>

        <ErrorBanner message={error} />
        <ChannelSummary result={channelResult} />

        {activeTab === 'dashboard' ? (
          <Dashboard
            sections={dashboardSections}
            loading={dashboardLoading}
            region={region}
            sortBy={sortBy}
            timeRangeLabel={selectedTimeRangeLabel}
            onViewAll={loadCategory}
          />
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-red-500">{pageTitle}</p>
                <h2 className="text-2xl font-black text-slate-950">{videos.length ? `${videos.length} videos found` : 'Ready to analyze'}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Time range applies to keyword, category, and channel analysis. Official trending is YouTube's current most-popular list.
                </p>
              </div>
              <div className="hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm sm:flex">
                <Sparkles size={16} className="text-red-500" /> {selectedTimeRangeLabel}
              </div>
            </div>

            <VideoGrid videos={videos} loading={loading} />
          </>
        )}
      </main>
    </div>
  );
}

function Dashboard({ sections, loading, region, sortBy, timeRangeLabel, onViewAll }) {
  return (
    <section>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-red-500">
            <LayoutDashboard size={16} /> Category dashboard
          </p>
          <h2 className="text-2xl font-black text-slate-950">Top videos by category</h2>
          <p className="mt-1 text-sm text-slate-500">
            Region: {region} · Period: {timeRangeLabel} · Sorted by: {sortBy}
          </p>
        </div>
        <div className="hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm sm:flex">
          <Sparkles size={16} className="text-red-500" /> Compact scan mode
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-[420px] animate-pulse rounded-3xl bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sections.map((section) => (
            <CategorySection key={section.key} section={section} onViewAll={onViewAll} />
          ))}
        </div>
      )}
    </section>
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
