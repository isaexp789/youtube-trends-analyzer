import { ExternalLink, MessageCircle, ThumbsUp, Eye, CalendarDays } from 'lucide-react';
import { formatCount } from '../lib/videoMetrics.js';

export default function VideoCard({ video, variant = 'standard', rank }) {
  if (variant === 'compact') return <CompactVideoCard video={video} rank={rank} />;

  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <a href={video.url} target="_blank" rel="noreferrer" className="block overflow-hidden bg-slate-100">
        <img src={video.thumbnail} alt={video.title} className="aspect-video w-full object-cover transition duration-300 group-hover:scale-105" />
      </a>
      <div className="space-y-3 p-4">
        <div>
          <div className="mb-2 flex flex-wrap gap-2 text-xs font-semibold">
            {rank && <span className="rounded-full bg-slate-950 px-2.5 py-1 text-white">#{rank}</span>}
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-red-600">{video.category}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{video.relativeTime}</span>
          </div>
          <h3 className="line-clamp-2 min-h-[3rem] text-base font-bold leading-snug text-slate-950">{video.title}</h3>
          <p className="mt-1 line-clamp-1 text-sm font-medium text-slate-500">{video.channelTitle}</p>
        </div>

        <div className="grid grid-cols-4 gap-2 text-sm">
          <Metric icon={<Eye size={14} />} label="Views" value={formatCount(video.views)} />
          <Metric icon={<ThumbsUp size={14} />} label="Likes" value={formatCount(video.likes)} />
          <Metric icon={<MessageCircle size={14} />} label="Comments" value={formatCount(video.comments)} />
          <Metric label="ER" value={`${video.engagementRate}%`} />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1"><CalendarDays size={14} /> {video.publishedDate}</span>
          <a href={video.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-slate-900 hover:text-red-600">
            YouTube <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </article>
  );
}

function CompactVideoCard({ video, rank }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <a href={video.url} target="_blank" rel="noreferrer" className="grid grid-cols-[2rem_112px_1fr] gap-3 p-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-950 text-xs font-black text-white">
          {rank ?? '-'}
        </div>
        <img src={video.thumbnail} alt={video.title} className="aspect-video w-full rounded-xl bg-slate-100 object-cover" />
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-red-600">{video.category}</span>
            <span>{video.relativeTime}</span>
          </div>
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-950 group-hover:text-red-600">{video.title}</h3>
          <p className="mt-1 line-clamp-1 text-xs font-medium text-slate-500">{video.channelTitle}</p>
          <div className="mt-2 grid grid-cols-4 gap-1 text-[11px]">
            <CompactMetric label="Views" value={formatCount(video.views)} />
            <CompactMetric label="Likes" value={formatCount(video.likes)} />
            <CompactMetric label="Comments" value={formatCount(video.comments)} />
            <CompactMetric label="ER" value={`${video.engagementRate}%`} />
          </div>
        </div>
      </a>
    </article>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-2">
      {icon && <div className="mb-0.5 text-slate-400">{icon}</div>}
      <p className="font-bold text-slate-950">{value}</p>
      <p className="text-[11px] text-slate-500">{label}</p>
    </div>
  );
}

function CompactMetric({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 px-2 py-1">
      <p className="font-black text-slate-900">{value}</p>
      <p className="text-slate-500">{label}</p>
    </div>
  );
}
