import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { WeekdayGroup } from '@/lib/provinces';

interface WeekdayDirectoryProps {
  groups: readonly WeekdayGroup[];
}

export function WeekdayDirectory({ groups }: WeekdayDirectoryProps) {
  return (
    <section aria-labelledby="weekday-directory-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="weekday-directory-heading"
          className="text-lg font-semibold tracking-tight text-slate-950 sm:text-xl"
        >
          Lịch mở thưởng theo ngày trong tuần
        </h2>
        <p className="text-xs text-slate-500 sm:text-sm">
          Chọn một đài để xem bản đồ nhiệt 00–99 và bảng lô gan
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {groups.map((group) => (
          <div
            key={group.weekday}
            className="flex flex-col rounded-lg border border-slate-200 bg-white"
          >
            <div className="flex items-baseline justify-between border-b border-slate-200 px-4 py-3">
              <h3 className="text-base font-semibold text-slate-950">
                {group.label}
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {group.provinces.length} đài
              </span>
            </div>

            <ul className="divide-y divide-slate-100 px-2 py-1.5">
              {group.provinces.map((province) => (
                <li key={`${group.weekday}-${province.slug}`}>
                  <Link
                    href={`/${province.slug}`}
                    className="group flex min-h-[44px] items-center justify-between rounded-md px-2.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  >
                    <span className="truncate">{province.name}</span>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-700"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
