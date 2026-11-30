import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DrawDateNavProps {
  daySlug: string;
  weekdayLabel: string;
  selectedDate: string | null;
  prevDate: string | null;
  nextDate: string | null;
  totalDates: number;
}

function formatViDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function DrawDateNav({
  daySlug,
  weekdayLabel,
  selectedDate,
  prevDate,
  nextDate,
  totalDates,
}: DrawDateNavProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-slate-950 sm:text-base">
          {selectedDate
            ? `${weekdayLabel}, ngày ${formatViDate(selectedDate)}`
            : `${weekdayLabel} — Không có kỳ quay`}
        </p>
        <p className="text-xs text-slate-500">
          <span className="font-mono tabular-nums">{totalDates}</span> kỳ mở
          thưởng đã lưu
        </p>
      </div>

      <div className="flex items-center gap-2">
        {prevDate ? (
          <Link
            href={`/ket-qua/${daySlug}?date=${prevDate}`}
            rel="prev"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kỳ trước ({formatViDate(prevDate)})</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-400 sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kỳ trước</span>
          </span>
        )}

        {nextDate ? (
          <Link
            href={`/ket-qua/${daySlug}?date=${nextDate}`}
            rel="next"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-sm"
          >
            <span>Kỳ sau ({formatViDate(nextDate)})</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-400 sm:text-sm"
          >
            <span>Kỳ sau</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  );
}
