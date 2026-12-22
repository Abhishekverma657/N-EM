export function ShimmerBar({ className = 'h-4 w-full' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200 ${className}`} />;
}

export function CardListShimmer({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
        >
          <div className="flex items-center justify-between">
            <ShimmerBar className="h-5 w-36" />
            <ShimmerBar className="h-5 w-24 rounded-full" />
          </div>
          <ShimmerBar className="h-6 w-3/4" />
          <div className="grid grid-cols-3 gap-3 pt-1">
            <ShimmerBar className="h-4 w-full" />
            <ShimmerBar className="h-4 w-full" />
            <ShimmerBar className="h-4 w-full" />
          </div>
          <div className="flex justify-end pt-2">
            <ShimmerBar className="h-9 w-36 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableShimmer({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3 py-2">
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((_, c) => (
          <ShimmerBar key={c} className="h-4 w-24 bg-slate-300" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="grid gap-3 py-3 border-t border-slate-100"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }).map((_, c) => (
            <ShimmerBar key={c} className="h-4 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function DetailShimmer() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <ShimmerBar className="h-4 w-32" />
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex justify-between">
          <ShimmerBar className="h-6 w-40" />
          <ShimmerBar className="h-6 w-28 rounded-full" />
        </div>
        <ShimmerBar className="h-8 w-2/3" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
          <ShimmerBar className="h-12 w-full" />
          <ShimmerBar className="h-12 w-full" />
          <ShimmerBar className="h-12 w-full" />
          <ShimmerBar className="h-12 w-full" />
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
        <ShimmerBar className="h-6 w-48" />
        <TableShimmer rows={3} cols={4} />
      </div>
    </div>
  );
}
