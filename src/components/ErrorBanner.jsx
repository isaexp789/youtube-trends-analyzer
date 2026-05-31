export default function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">
      {message}
    </div>
  );
}
