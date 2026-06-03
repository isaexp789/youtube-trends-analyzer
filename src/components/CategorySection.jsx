import VideoCard from './VideoCard.jsx';

export default function CategorySection({ section }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-red-500">Ranked category</p>
          <h3 className="text-xl font-black text-slate-950">{section.label}</h3>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
          Top {section.videos?.length ?? 0}
        </span>
      </div>

      <div className="grid gap-3">
        {section.error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            {section.error}
          </div>
        ) : section.videos?.length ? (
          section.videos.map((video, index) => (
            <VideoCard key={video.id} video={video} variant="compact" rank={index + 1} />
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 p-5 text-sm text-slate-500">
            No videos found for this category.
          </div>
        )}
      </div>
    </section>
  );
}
