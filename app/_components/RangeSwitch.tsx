import Link from 'next/link';
import type { DayParamKey } from './SpecialPrizePanel';

export type DrawRangeKey = '30' | '60' | '90' | 'all';

interface RangeOption {
  key: DrawRangeKey;
  label: string;
}

const RANGE_OPTIONS: readonly RangeOption[] = [
  { key: '30', label: '30 kỳ' },
  { key: '60', label: '60 kỳ' },
  { key: '90', label: '90 kỳ' },
  { key: 'all', label: 'Tất cả' },
];

interface RangeSwitchProps {
  slug: string;
  activeRange: DrawRangeKey;
  activeDay?: DayParamKey | null;
}

function buildRangeHref(
  slug: string,
  range: DrawRangeKey,
  day?: DayParamKey | null,
): string {
  const params = new URLSearchParams();
  params.set('range', range);
  if (day) params.set('day', day);
  return `/${slug}?${params.toString()}`;
}

export function RangeSwitch({
  slug,
  activeRange,
  activeDay,
}: RangeSwitchProps) {
  return (
    <nav
      aria-label="Chọn phạm vi số kỳ thống kê"
      className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-muted p-1"
    >
      {RANGE_OPTIONS.map((option) => {
        const isActive = option.key === activeRange;
        return (
          <Link
            key={option.key}
            href={buildRangeHref(slug, option.key, activeDay)}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm ${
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
  );
}
