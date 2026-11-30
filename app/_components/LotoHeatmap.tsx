import type { LotoFrequencyResult } from '@/lib/stats';

interface LotoHeatmapProps {
  frequency: LotoFrequencyResult;
}

const LEVEL_STYLES: readonly string[] = [
  'border-slate-200 bg-slate-50 text-slate-600',
  'border-teal-200 bg-teal-50 text-teal-900',
  'border-teal-300 bg-teal-200/80 text-teal-950',
  'border-teal-700 bg-teal-600 text-white',
  'border-teal-950 bg-teal-900 text-white',
];

function computeIntensityLevel(
  count: number,
  minCount: number,
  maxCount: number,
): number {
  if (count <= 0 || maxCount <= minCount) {
    return count > 0 ? 2 : 0;
  }
  const ratio = (count - minCount) / (maxCount - minCount);
  if (ratio <= 0.2) return 0;
  if (ratio <= 0.45) return 1;
  if (ratio <= 0.7) return 2;
  if (ratio <= 0.88) return 3;
  return 4;
}

export function LotoHeatmap({ frequency }: LotoHeatmapProps) {
  const counts = frequency.items.map((item) => item.count);
  const minCount = counts.length > 0 ? Math.min(...counts) : 0;
  const maxCount = counts.length > 0 ? Math.max(...counts) : 0;
  const avgCount =
    frequency.drawsCounted > 0
      ? ((frequency.totalOccurrences / 100)).toFixed(1)
      : '0.0';

  return (
    <section
      aria-labelledby="loto-heatmap-heading"
      className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2
            id="loto-heatmap-heading"
            className="text-lg font-semibold tracking-tight text-slate-950"
          >
            Bản đồ nhiệt tần suất loto 00–99
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
            {frequency.drawsCounted} kỳ quay · Tổng{' '}
            <span className="font-mono tabular-nums font-medium text-slate-900">
              {frequency.totalOccurrences}
            </span>{' '}
            lượt về · Trung bình{' '}
            <span className="font-mono tabular-nums font-medium text-slate-900">
              {avgCount}
            </span>{' '}
            lượt/số
          </p>
        </div>

        <div
          className="flex items-center gap-1.5 text-xs text-slate-600"
          aria-label="Chú giải mức tần suất"
        >
          <span>Ít ({minCount})</span>
          {LEVEL_STYLES.map((styleClass, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className={`h-3.5 w-3.5 rounded-xs border ${styleClass}`}
            />
          ))}
          <span>Nhiều ({maxCount})</span>
        </div>
      </div>

      {frequency.drawsCounted === 0 ? (
        <p className="rounded-md border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
          Chưa có dữ liệu kỳ quay cho đài này.
        </p>
      ) : (
        <div
          role="grid"
          aria-label="Bản đồ nhiệt tần suất loto từ 00 đến 99"
          className="grid grid-cols-10 gap-1 sm:gap-1.5"
        >
          {frequency.items.map((item) => {
            const level = computeIntensityLevel(item.count, minCount, maxCount);
            const title = `Loto ${item.loto}: ${item.count} lần${
              item.lastSeenDate ? ` · Gần nhất ${item.lastSeenDate}` : ''
            }`;
            return (
              <div
                key={item.loto}
                role="gridcell"
                data-heatmap-cell="true"
                data-loto={item.loto}
                data-count={item.count}
                title={title}
                className={`flex flex-col items-center justify-center rounded-md border px-0.5 py-1.5 text-center sm:py-2.5 ${LEVEL_STYLES[level]}`}
              >
                <span className="font-mono text-[11px] font-bold leading-tight tabular-nums sm:text-sm">
                  {item.loto}
                </span>
                <span className="mt-0.5 font-mono text-[10px] leading-tight tabular-nums opacity-85 sm:text-xs">
                  {item.count}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
