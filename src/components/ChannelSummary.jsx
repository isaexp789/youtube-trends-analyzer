import { formatCount } from '../lib/videoMetrics.js';

export default function ChannelSummary({ result }) {
  if (!result) return null;
  const { channel, summary } = result;

  return (
    <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          {channel.thumbnail && <img src={channel.thumbnail} alt={channel.title} className="h-16 w-16 rounded-full" />}
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-red-500">Channel analysis</p>
            <h2 className="text-2xl font-black text-slate-950">{channel.title}</h2>
            <a href={channel.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-slate-500 hover:text-red-600">
              View channel on YouTube
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Subscribers" value={formatCount(channel.subscriberCount)} />
          <Stat label="Avg. views" value={formatCount(summary.averageViews)} />
          <Stat label="Avg. engagement" value={`${summary.averageEngagementRate}%`} />
          <Stat label="Post cadence" value={summary.publishFrequencyDays ? `${summary.publishFrequencyDays}d` : 'N/A'} />
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Best recent video</p>
          <p className="mt-1 font-bold text-slate-900">{summary.topVideo?.title ?? 'N/A'}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Recurring title topics</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {summary.topTopics.length ? (
              summary.topTopics.map((topic) => (
                <span key={topic.label} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700">
                  {topic.label} × {topic.count}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-500">Not enough data</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="min-w-28 rounded-2xl bg-slate-50 p-4 text-center">
      <p className="text-lg font-black text-slate-950">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
