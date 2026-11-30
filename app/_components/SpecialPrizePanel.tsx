import Link from 'next/link';
import type { SpecialPrizeResult } from '@/lib/stats';
import { DigitBarChart } from './DigitBarChart';
import type { DrawRangeKey } from './RangeSwitch';

export type DayParamKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

const DAY_OPTIONS: readonly { key: DayParamKey | 'all'; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'mon', label: 'T2' },
  { key: 'tue', label: 'T3' },
  { key: 'wed', label: 'T4' },
  { key: 'thu', label: 'T5' },
  { key: 'fri', label: 'T6' },
  { key: 'sat', label: 'T7' },
  { key: 'sun', label: 'CN' },
];

interface SpecialPrizePanelProps {
  slug: string;
  provinceName: string;
  activeRange: DrawRangeKey;
  activeDay: DayParamKey | null;
  stats: SpecialPrizeResult;
}

function buildFilterHref(
  slug: string,
  range: DrawRangeKey,
  day: DayParamKey | 'all',
): string {
  const params = new URLSearchParams();
  if (range !== 'all') params.set('range', range);
  if (day !== 'all') params.set('day', day);
  const qs = params.toString();
  return qs ? `/${slug}?${qs}` : `/${slug}`;
}

function formatViDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function SpecialPrizePanel({
  slug,
  provinceName,
  activeRange,
  activeDay,
  stats,
}: SpecialPrizePanelProps) {
  const selectedKey = activeDay ?? 'all';

  return (
    <section
      aria-labelledby="special-prize-heading"
      className="rounded-lg border border-line bg-surface p-4 sm:p-6"
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="special-prize-heading"
            className="text-lg font-semibold tracking-tight text-ink"
          >
            Thống kê Giải Đặc Biệt (ĐB)
          </h2>
          <p className="mt-0.5 text-xs text-ink-secondary sm:text-sm">
            Phân tích 2 chữ số cuối Giải ĐB ·{' '}
            <span className="font-mono font-medium tabular-nums text-ink">
              {stats.drawsCounted}
            </span>{' '}
            kỳ quay
            {stats.fromDate && stats.toDate
              ? ` (${formatViDate(stats.fromDate)} – ${formatViDate(stats.toDate)})`
              : ''}
          </p>
        </div>

        <nav
          aria-label="Lọc Giải Đặc Biệt theo thứ trong tuần"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-line bg-surface-muted p-1"
        >
          {DAY_OPTIONS.map((option) => {
            const isActive = option.key === selectedKey;
            return (
              <Link
                key={option.key}
                href={buildFilterHref(slug, activeRange, option.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex min-h-[36px] shrink-0 items-center justify-center whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isActive
                    ? 'bg-primary text-on-primary'
                    : 'text-ink-secondary hover:bg-surface hover:text-ink'
                }`}
              >
                {option.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {stats.drawsCounted === 0 ? (
        <div className="rounded-md border border-line bg-surface-subtle px-4 py-8 text-center text-sm text-ink-secondary">
          <p>
            Không có kỳ quay Giải Đặc Biệt của đài {provinceName} cho bộ lọc
            ngày này.
          </p>
          <Link
            href={buildFilterHref(slug, activeRange, 'all')}
            className="mt-3 inline-flex min-h-[40px] items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:bg-primary-hover"
          >
            Xem tất cả các ngày quay
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <DigitBarChart
              groupKey="head"
              title="Đầu ĐB (0–9)"
              subtitle="Chữ số hàng chục"
              counts={stats.head}
            />
            <DigitBarChart
              groupKey="tail"
              title="Đuôi ĐB (0–9)"
              subtitle="Chữ số hàng đơn vị"
              counts={stats.tail}
            />
            <DigitBarChart
              groupKey="sum"
              title="Tổng ĐB (0–9)"
              subtitle="(Đầu + Đuôi) chia lấy dư 10"
              counts={stats.sum}
            />
          </div>

          <div className="space-y-3 border-t border-line pt-6">
            <h3 className="text-sm font-semibold text-ink">
              10 kỳ Giải Đặc Biệt gần nhất
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs font-semibold text-ink-secondary">
                    <th scope="col" className="py-2 pr-3">Ngày quay</th>
                    <th scope="col" className="px-3 py-2">Giải ĐB</th>
                    <th scope="col" className="px-3 py-2 text-right">2 số cuối</th>
                    <th scope="col" className="py-2 pl-3 text-right">Đầu · Đuôi · Tổng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-subtle">
                  {stats.latest.map((draw) => (
                    <tr
                      key={`${draw.date}-${draw.number}`}
                      data-db-row="true"
                      data-date={draw.date}
                      data-number={draw.number}
                      className="transition-colors hover:bg-gold-soft"
                    >
                      <td className="py-2.5 pr-3 font-mono text-xs tabular-nums text-ink-secondary sm:text-sm">
                        {formatViDate(draw.date)}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-sm font-bold tabular-nums text-primary">
                        {draw.number}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-sm font-semibold tabular-nums text-gold-ink">
                        {draw.loto}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono text-xs tabular-nums text-ink-secondary sm:text-sm">
                        {draw.head} · {draw.tail} · {draw.sum}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
