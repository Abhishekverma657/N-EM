export function splitIntoPoints(text: string): { intro?: string; points: string[] } {
  const raw = (text || '').trim();
  if (!raw) return { points: [] };

  // Split by newlines first
  const lines = raw
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length > 1) {
    return { points: lines };
  }

  // Split inline numbered points like "1. Foo 2. Bar 3. Baz"
  const numberedPattern = /(?:^|\s)(\d{1,2}\.\s+)/;
  if (numberedPattern.test(raw)) {
    const parts = raw.split(/\s*(?=\b\d{1,2}\.\s)/).map((p) => p.trim()).filter(Boolean);
    if (parts.length > 1) {
      const firstIsNumbered = /^\d{1,2}\.\s/.test(parts[0]);
      if (!firstIsNumbered) {
        return { intro: parts[0], points: parts.slice(1) };
      }
      return { points: parts };
    }
  }

  return { points: [raw] };
}

export default function PointList({
  text,
  className = 'text-xs text-slate-700',
  columns = 1,
}: {
  text?: string;
  className?: string;
  columns?: 1 | 2;
}) {
  if (!text) return null;
  const { intro, points } = splitIntoPoints(text);

  if (points.length <= 1 && !intro) {
    return <p className={`leading-relaxed ${className}`}>{text}</p>;
  }

  const listClass =
    columns === 2 && points.length > 2
      ? 'grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2'
      : 'space-y-1.5';

  return (
    <div className={`space-y-2 ${className}`}>
      {intro && <p className="font-semibold text-slate-800">{intro}</p>}
      <ul className={listClass}>
        {points.map((pt, i) => {
          const hasNum = /^\d{1,2}\.\s/.test(pt);
          return (
            <li key={i} className="flex items-start gap-2 leading-relaxed">
              {!hasNum && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#bd171c] mt-1.5 shrink-0" />
              )}
              <span>{pt}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
