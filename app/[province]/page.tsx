import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDrawRepository } from '@/lib/db';
import { getProvinceBySlug } from '@/lib/provinces';
import { buildPageMetadata } from '@/lib/seo';
import {
  lotoFrequency,
  lotoGan,
  specialPrizeStats,
  type StatsWeekdayName,
} from '@/lib/stats';
import { LotoGanTable } from '../_components/LotoGanTable';
import { LotoHeatmap } from '../_components/LotoHeatmap';
import { RandomnessNotice } from '../_components/RandomnessNotice';
import { RangeSwitch, type DrawRangeKey } from '../_components/RangeSwitch';
import { SiteHeader } from '../_components/SiteHeader';
import {
  SpecialPrizePanel,
  type DayParamKey,
} from '../_components/SpecialPrizePanel';

interface ProvincePageProps {
  params: Promise<{ province: string }>;
  searchParams: Promise<{
    range?: string | string[];
    day?: string | string[];
  }>;
}

const DAY_PARAM_MAP: Readonly<Record<DayParamKey, StatsWeekdayName>> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

function parseRangeParam(raw: string | string[] | undefined): {
  key: DrawRangeKey;
  lastDraws: number | undefined;
} {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim().toLowerCase();
  if (value === '30') return { key: '30', lastDraws: 30 };
  if (value === '60') return { key: '60', lastDraws: 60 };
  if (value === '90') return { key: '90', lastDraws: 90 };
  return { key: 'all', lastDraws: undefined };
}

function parseDayParam(raw: string | string[] | undefined): {
  key: DayParamKey | null;
  weekday: StatsWeekdayName | undefined;
} {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim().toLowerCase();
  if (value && value in DAY_PARAM_MAP) {
    const key = value as DayParamKey;
    return { key, weekday: DAY_PARAM_MAP[key] };
  }
  return { key: null, weekday: undefined };
}

function formatViDate(isoDate: string | null): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ province: string }>;
}): Promise<Metadata> {
  const { province } = await params;
  const info = getProvinceBySlug(province);
  if (!info) {
    return { title: 'Không tìm thấy đài · XSMN Thống Kê' };
  }
  return buildPageMetadata({
    title: `Thống kê XSMN ${info.name} — Bản đồ nhiệt Loto, Lô Gan & Giải ĐB`,
    description: `Bản đồ nhiệt tần suất loto 00-99, top 20 lô gan và thống kê đầu, đuôi, tổng Giải Đặc Biệt đài ${info.name} (Xổ số Miền Nam).`,
    canonicalPath: `/${info.slug}`,
  });
}

export default async function ProvincePage({
  params,
  searchParams,
}: ProvincePageProps) {
  const [{ province }, query] = await Promise.all([params, searchParams]);
  const info = getProvinceBySlug(province);

  if (!info) {
    notFound();
  }

  const range = parseRangeParam(query.range);
  const day = parseDayParam(query.day);
  const repository = getDrawRepository();
  const entries = await repository.query({ province: info.name });

  const frequency = lotoFrequency(entries, {
    province: info.name,
    lastDraws: range.lastDraws,
  });
  const gan = lotoGan(entries, info.name);
  const special = specialPrizeStats(entries, {
    province: info.name,
    weekday: day.weekday,
    lastDraws: range.lastDraws,
  });

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader activeSlug={info.slug} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        <section className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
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
              <span className="font-medium text-ink">{info.name}</span>
            </nav>

            <h1 className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Thống kê đài {info.name}
            </h1>

            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-secondary sm:text-sm">
              <span>Lịch quay: {info.weekdayLabels.join(', ')}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {gan.drawsCounted} kỳ đã lưu
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Phạm vi hiển thị:{' '}
                <span className="font-mono font-medium tabular-nums text-ink">
                  {formatViDate(frequency.fromDate)} –{' '}
                  {formatViDate(frequency.toDate)}
                </span>
              </span>
            </p>
          </div>

          <div className="shrink-0">
            <RangeSwitch
              slug={info.slug}
              activeRange={range.key}
              activeDay={day.key}
            />
          </div>
        </section>

        <LotoHeatmap frequency={frequency} />

        <SpecialPrizePanel
          slug={info.slug}
          provinceName={info.name}
          activeRange={range.key}
          activeDay={day.key}
          stats={special}
        />

        <LotoGanTable gan={gan} />

        <RandomnessNotice />
      </main>
    </div>
  );
}
