import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, LayoutDashboard, PlayCircle, RefreshCw, Sparkles } from 'lucide-react';
import CategorySection from './components/CategorySection.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';
import { DASHBOARD_CATEGORIES, REGIONS, SORT_OPTIONS } from './constants/options.js';
import { fetchDashboardSections } from './lib/youtubeApi.js';

export default function App() {
  const [region, setRegion] = useState('TW');
  const [sortBy, setSortBy] = useState('views');
  const [dashboardSections, setDashboardSections] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const totalVideos = useMemo(
    () => dashboardSections.reduce((sum, section) => sum + (section.videos?.length ?? 0), 0),
    [dashboardSections],
  );

  useEffect(() => {
    loadDashboard();
  }, [region, sortBy]);

  async function loadDashboard() {
    setDashboardLoading(true);
    setError('');
    try {
      const data = await fetchDashboardSections({
        sections: DASHBOARD_CATEGORIES,
        region,
        sortBy,
        maxResultsPerSection: 10,
      });
      setDashboardSections(data);
      setLastUpdated(new Date());
    } catch (err) {
      setDashboardSections([]);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setDashboardLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="overflow-hidden bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-red-100">
                <PlayCircle size={18} className="text-red-400" /> Daily YouTube Hot Video Dashboard
              </div>
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Ranked videos by category</h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                One daily scan across News, Business, Tech, Baseball, Tennis, and Music. Games and Shorts are excluded from the dashboard.
              </p>
            </div>

            <div className="grid gap-3 rounded-3xl border border-white/10 bg-white/10 p-4 text-sm text-slate-200 sm:grid-cols-3 lg:min-w-[420px]">
              <SummaryMetric label="Categories" value={DASHBOARD_CATEGORIES.length} />
              <SummaryMetric label="Videos" value={totalVideos} />
              <SummaryMetric label="Refresh" value="Daily" />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
              <Field label="Region">
                <select value={region} onChange={(event) => setRegion(event.target.value)} className="input">
                  {REGIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </Field>

              <Field label="Rank by">
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="input">
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </Field>
            </div>

            <button
              onClick={loadDashboard}
              disabled={dashboardLoading}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <RefreshCw size={16} className={dashboardLoading ? 'animate-spin' : ''} />
              {dashboardLoading ? 'Refreshing' : 'Refresh dashboard'}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-600">
              <CalendarCheck size={15} /> Intended for once-a-day review
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-600">
              <Sparkles size={15} className="text-red-500" /> Ranked · no Games · no Shorts
            </span>
            {lastUpdated && (
              <span className="text-slate-400">Last updated: {lastUpdated.toLocaleString()}</span>
            )}
          </div>
        </section>

        <ErrorBanner message={error} />
        <Dashboard sections={dashboardSections} loading={dashboardLoading} region={region} sortBy={sortBy} />
      </main>
    </div>
  );
}

function Dashboard({ sections, loading, region, sortBy }) {
  return (
    <section>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-red-500">
            <LayoutDashboard size={16} /> Daily ranked dashboard
          </p>
          <h2 className="text-2xl font-black text-slate-950">Top videos by category</h2>
          <p className="mt-1 text-sm text-slate-500">
            Region: {region} · Ranked by: {sortBy} · Recent 30-day search window where category-specific search is required
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-[520px] animate-pulse rounded-3xl bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sections.map((section) => (
            <CategorySection key={section.key} section={section} />
          ))}
        </div>
      )}
    </section>
  );
}

function SummaryMetric({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3">
      <p className="text-2xl font-black text-white">{value}</p>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-300">{label}</p>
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
