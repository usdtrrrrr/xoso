import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDrawRepository } from '@/lib/db';
import {
  getSortedProvinceOptions,
  parseProvinceDayParam,
  parseProvinceRangeParam,
} from '@/lib/province-nav';
import { getProvinceBySlug } from '@/lib/provinces';
import { buildPageMetadata } from '@/lib/seo';
import { lotoFrequency, lotoGan, specialPrizeStats } from '@/lib/stats';
import { LotoGanTable } from '../_components/LotoGanTable';
import { LotoHeatmap } from '../_components/LotoHeatmap';
import { ProvinceQuickSelect } from '../_components/ProvinceQuickSelect';
import { RandomnessNotice } from '../_components/RandomnessNotice';
import { RangeSwitch } from '../_components/RangeSwitch';
import { SiteHeader } from '../_components/SiteHeader';
import { SpecialPrizePanel } from '../_components/SpecialPrizePanel';

interface ProvincePageProps {
  params: Promise<{ province: string }>;
  searchParams: Promise<{
    range?: string | string[];
    day?: string | string[];
  }>;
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

  const range = parseProvinceRangeParam(query.range);
  const day = parseProvinceDayParam(query.day);
  const provinceOptions = getSortedProvinceOptions();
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
      <SiteHeader
        activeSlug={info.slug}
        activeRange={range.key}
        activeDay={day.key}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        <section className="flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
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

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <ProvinceQuickSelect
              options={provinceOptions}
              activeSlug={info.slug}
              activeRange={range.key}
              activeDay={day.key}
              variant="toolbar"
            />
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
