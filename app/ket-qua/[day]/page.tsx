// app/ket-qua/[day]/page.tsx — Weekday results archive page powered by shared cached per-province loader
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getWeekdayGroupBySlug, getWeekdayGroups } from '@/lib/provinces';
import { loadWeekdayPageResults } from '@/lib/results';
import { buildPageMetadata } from '@/lib/seo';
import { DrawDateNav } from '../../_components/DrawDateNav';
import { RandomnessNotice } from '../../_components/RandomnessNotice';
import { SiteHeader } from '../../_components/SiteHeader';
import { WeekdayResultsTable } from '../../_components/WeekdayResultsTable';
import { WeekdayTabs } from '../../_components/WeekdayTabs';

interface WeekdayResultsPageProps {
  params: Promise<{ day: string }>;
  searchParams: Promise<{ date?: string | string[] }>;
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
  return buildPageMetadata({
    title: `Kết quả XSMN ${group.label} (${names}) · XSMN Thống Kê`,
    description: `Bảng kết quả xổ số Miền Nam ${group.label} gồm ${names}, đầy đủ giải 8 đến Giải Đặc Biệt.`,
    canonicalPath: `/ket-qua/${group.slug}`,
  });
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

  const requestedDate = parseRequestedDate(query.date);
  const bundle = await loadWeekdayPageResults(group, requestedDate);
  const allGroups = getWeekdayGroups();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader activeNav="results" />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        <section className="space-y-4 border-b border-line pb-6">
          <nav
            aria-label="Đường dẫn"
            className="flex items-center gap-2 text-xs text-ink-muted sm:text-sm"
          >
            <Link
              href="/"
              className="transition-colors hover:text-ink hover:underline"
            >
              Trang chủ
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-ink">Kết quả {group.label}</span>
          </nav>

          <div className="space-y-1.5">
            <h1 className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Kết quả XSMN {group.label}
            </h1>
            <p className="text-xs text-ink-secondary sm:text-sm">
              Các đài mở thưởng:{' '}
              {group.provinces.map((p) => p.name).join(' · ')}
            </p>
          </div>

          <WeekdayTabs groups={allGroups} activeSlug={group.slug} />
        </section>

        <DrawDateNav
          daySlug={group.slug}
          weekdayLabel={group.label}
          selectedDate={bundle.selectedDate}
          prevDate={bundle.prevDate}
          nextDate={bundle.nextDate}
          totalDates={bundle.availableDates.length}
        />

        {bundle.selectedDate ? (
          <WeekdayResultsTable
            date={bundle.selectedDate}
            provinces={group.provinces}
            entriesByProvince={bundle.entriesByProvince}
          />
        ) : (
          <section className="rounded-lg border border-line bg-surface px-4 py-10 text-center text-sm text-ink-secondary">
            <p>
              {requestedDate
                ? `Không tìm thấy kỳ quay ${group.label} cho ngày ${requestedDate}.`
                : `Chưa có dữ liệu kỳ quay cho ${group.label}.`}
            </p>
            {bundle.latestDate ? (
              <Link
                href={`/ket-qua/${group.slug}`}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
              >
                Xem kỳ gần nhất ({bundle.latestDate})
              </Link>
            ) : null}
          </section>
        )}

        <RandomnessNotice />
      </main>
    </div>
  );
}
