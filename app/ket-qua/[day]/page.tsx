import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDrawRepository, type DrawEntry } from '@/lib/db';
import { getWeekdayGroupBySlug, getWeekdayGroups } from '@/lib/provinces';
import { getWeekdayIndex } from '@/lib/scraper/schedule';
import { DrawDateNav } from '../../_components/DrawDateNav';
import { RandomnessNotice } from '../../_components/RandomnessNotice';
import { SiteHeader } from '../../_components/SiteHeader';
import { WeekdayResultsTable } from '../../_components/WeekdayResultsTable';
import { WeekdayTabs } from '../../_components/WeekdayTabs';

interface WeekdayResultsPageProps {
  params: Promise<{ day: string }>;
  searchParams: Promise<{ date?: string | string[] }>;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isDateOnWeekday(isoDate: string, targetWeekday: number): boolean {
  if (!ISO_DATE_RE.test(isoDate)) return false;
  try {
    return getWeekdayIndex(isoDate) === targetWeekday;
  } catch {
    return false;
  }
}

function parseRequestedDate(raw: string | string[] | undefined): string | null {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  return value ? value : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ day: string }>;
}): Promise<Metadata> {
  const { day } = await params;
  const group = getWeekdayGroupBySlug(day);
  if (!group) {
    return { title: 'Không tìm thấy ngày mở thưởng · XSMN Thống Kê' };
  }
  const names = group.provinces.map((p) => p.name).join(', ');
  return {
    title: `Kết quả XSMN ${group.label} (${names}) · XSMN Thống Kê`,
    description: `Bảng kết quả xổ số Miền Nam ${group.label} gồm ${names}, đầy đủ giải 8 đến Giải Đặc Biệt.`,
  };
}

export default async function WeekdayResultsPage({
  params,
  searchParams,
}: WeekdayResultsPageProps) {
  const [{ day }, query] = await Promise.all([params, searchParams]);
  const group = getWeekdayGroupBySlug(day);

  if (!group) {
    notFound();
  }

  const repository = getDrawRepository();
  const perProvince = await Promise.all(
    group.provinces.map(async (province) => {
      const rows = await repository.query({ province: province.name });
      const weekdayRows = rows.filter((entry) =>
        isDateOnWeekday(entry.date, group.weekday),
      );
      return { province, entries: weekdayRows };
    }),
  );

  const dateSet = new Set<string>();
  for (const item of perProvince) {
    for (const entry of item.entries) {
      dateSet.add(entry.date);
    }
  }
  const availableDates = Array.from(dateSet).sort();

  const requestedDate = parseRequestedDate(query.date);
  const latestDate =
    availableDates.length > 0
      ? availableDates[availableDates.length - 1]
      : null;

  const isRequestedFound =
    requestedDate !== null && availableDates.includes(requestedDate);
  const selectedDate = requestedDate
    ? isRequestedFound
      ? requestedDate
      : null
    : latestDate;

  const selectedIndex = selectedDate ? availableDates.indexOf(selectedDate) : -1;
  const prevDate = selectedIndex > 0 ? availableDates[selectedIndex - 1] : null;
  const nextDate =
    selectedIndex >= 0 && selectedIndex < availableDates.length - 1
      ? availableDates[selectedIndex + 1]
      : null;

  const entriesByProvince = new Map<string, DrawEntry[]>();
  if (selectedDate) {
    for (const item of perProvince) {
      entriesByProvince.set(
        item.province.name,
        item.entries.filter((entry) => entry.date === selectedDate),
      );
    }
  }

  const allGroups = getWeekdayGroups();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader activeNav="results" />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        <section className="space-y-4 border-b border-slate-200 pb-6">
          <nav
            aria-label="Đường dẫn"
            className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm"
          >
            <Link
              href="/"
              className="transition-colors hover:text-slate-900 hover:underline"
            >
              Trang chủ
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-800">
              Kết quả {group.label}
            </span>
          </nav>

          <div className="space-y-1.5">
            <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Kết quả XSMN {group.label}
            </h1>
            <p className="text-xs text-slate-600 sm:text-sm">
              Các đài mở thưởng:{' '}
              {group.provinces.map((p) => p.name).join(' · ')}
            </p>
          </div>

          <WeekdayTabs groups={allGroups} activeSlug={group.slug} />
        </section>

        <DrawDateNav
          daySlug={group.slug}
          weekdayLabel={group.label}
          selectedDate={selectedDate}
          prevDate={prevDate}
          nextDate={nextDate}
          totalDates={availableDates.length}
        />

        {selectedDate ? (
          <WeekdayResultsTable
            date={selectedDate}
            provinces={group.provinces}
            entriesByProvince={entriesByProvince}
          />
        ) : (
          <section className="rounded-lg border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-600">
            <p>
              {requestedDate
                ? `Không tìm thấy kỳ quay ${group.label} cho ngày ${requestedDate}.`
                : `Chưa có dữ liệu kỳ quay cho ${group.label}.`}
            </p>
            {latestDate ? (
              <Link
                href={`/ket-qua/${group.slug}`}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
              >
                Xem kỳ gần nhất ({latestDate})
              </Link>
            ) : null}
          </section>
        )}

        <RandomnessNotice />
      </main>
    </div>
  );
}
