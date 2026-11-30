const DIGITS: readonly string[] = [
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
];

interface DigitBarChartProps {
  groupKey: 'head' | 'tail' | 'sum';
  title: string;
  subtitle: string;
  counts: Record<string, number>;
}

export function DigitBarChart({
  groupKey,
  title,
  subtitle,
  counts,
}: DigitBarChartProps) {
  const total = DIGITS.reduce((acc, digit) => acc + (counts[digit] ?? 0), 0);
  const maxVal = Math.max(1, ...DIGITS.map((digit) => counts[digit] ?? 0));

  return (
    <div
      data-special-group={groupKey}
      data-special-total={total}
      className="space-y-2.5"
    >
      <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-600">
          Tổng: {total}
        </span>
      </div>

      <div className="space-y-1.5">
        {DIGITS.map((digit) => {
          const count = counts[digit] ?? 0;
          const pct = Math.round((count / maxVal) * 100);
          const isPeak = count === maxVal && count > 0;
          return (
            <div
              key={digit}
              data-digit={digit}
              data-count={count}
              className="grid grid-cols-[1.5rem_1fr_2.25rem] items-center gap-2 text-xs"
            >
              <span className="font-mono font-semibold tabular-nums text-slate-800">
                {digit}
              </span>
              <svg
                viewBox="0 0 100 8"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="h-2.5 w-full overflow-hidden rounded-xs bg-slate-100"
              >
                <rect
                  x="0"
                  y="0"
                  width={pct}
                  height="8"
                  className={isPeak ? 'fill-teal-800' : 'fill-teal-600'}
                />
              </svg>
              <span className="text-right font-mono tabular-nums text-slate-700">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
