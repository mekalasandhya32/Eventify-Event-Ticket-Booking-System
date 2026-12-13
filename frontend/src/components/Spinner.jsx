export default function Spinner({ label = "Loading" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink/60" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-stub border-t-transparent" />
      <span>{label}…</span>
    </div>
  );
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton h-44 rounded-3xl" style={{ animationDelay: `${i * 120}ms` }} />
      ))}
    </div>
  );
}
