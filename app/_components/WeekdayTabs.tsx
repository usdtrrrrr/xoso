import Link from 'next/link';
import type { WeekdayGroup } from '@/lib/provinces';

interface WeekdayTabsProps {
  groups: readonly WeekdayGroup[];
  activeSlug: string;
}

export function WeekdayTabs({ groups, activeSlug }: WeekdayTabsProps) {
  return (
    <nav
      aria-label="Chọn ngày mở thưởng trong tuần"
      className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
    >
      {groups.map((group) => {
        const isActive = group.slug === activeSlug;
        return (
          <Link
            key={group.slug}
            href={`/ket-qua/${group.slug}`}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-sm ${
              isActive
                ? 'bg-teal-700 text-white'
                : 'text-slate-700 hover:bg-white hover:text-slate-950'
            }`}
          >
            <span className="sm:hidden">{group.shortLabel}</span>
            <span className="hidden sm:inline">{group.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
