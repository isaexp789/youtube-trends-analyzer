import { ExternalLink, MessageCircle, ThumbsUp, Eye, CalendarDays } from 'lucide-react';
import { formatCount } from '../lib/videoMetrics.js';

export default function VideoCard({ video }) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <a href={video.url} target="_blank" rel="noreferrer" className="block overflow-hidden bg-slate-100">
        <img src={video.thumbnail} alt={video.title} className="aspect-video w-full object-cover transition duration-300 group-hover:scale-105" />
      </a>
      <div className="space-y-4 p-5">
        <div>
          <div className="mb-2 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-red-50 px-3 py-1 text-red-600">{video.category}</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{video.relativeTime}</span>
          </div>
          <h3 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold leading-snug text-slate-950">{video.title}</h3>
          <p className="mt-2 line-clamp-1 text-sm font-medium text-slate-500">{video.channelTitle}</p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-sm">
          <Metric icon={<Eye size={16} />} label="Views" value={formatCount(video.views)} />
          <Metric icon={<ThumbsUp size={16} />} label="Likes" value={formatCount(video.likes)} />
          <Metric icon={<MessageCircle size={16} />} label="Comments" value={formatCount(video.comments)} />
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm">
          <div>
            <p className="text-slate-500">Engagement</p>
            <p className="text-lg font-bold text-slate-900">{video.engagementRate}%</p>
          </div>
          <div className="text-right text-slate-500">
            <CalendarDays className="ml-auto mb-1" size={16} />
            <p>{video.publishedDate}</p>
          </div>
        </div>

        <a
          href={video.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600"
        >
          Open on YouTube <ExternalLink size={16} />
        </a>
      </div>
    </article>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <div className="mb-1 text-slate-400">{icon}</div>
      <p className="font-bold text-slate-950">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
