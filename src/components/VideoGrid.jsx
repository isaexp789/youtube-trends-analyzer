import VideoCard from './VideoCard.jsx';

export default function VideoGrid({ videos, loading }) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-[330px] animate-pulse rounded-3xl bg-slate-100" />
        ))}
      </div>
    );
  }

  if (!videos.length) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-lg font-bold text-slate-800">No videos yet</p>
        <p className="mt-2 text-slate-500">Try another keyword, region, category, channel, or time range.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}
