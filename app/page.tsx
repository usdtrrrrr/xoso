// app/page.tsx — Dynamic home page showing today's XSMN results above the 21-province weekday directory
import type { Metadata } from 'next';
import { getSortedProvinceOptions } from '@/lib/province-nav';
import { getAllProvinces, getWeekdayGroups } from '@/lib/provinces';
import { loadTodayHomeResults } from '@/lib/results';
import {
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  buildPageMetadata,
} from '@/lib/seo';
import { HomeProvincePicker } from './_components/HomeProvincePicker';
import { RandomnessNotice } from './_components/RandomnessNotice';
import { SiteHeader } from './_components/SiteHeader';
import { TodayResults } from './_components/TodayResults';
import { WeekdayDirectory } from './_components/WeekdayDirectory';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: DEFAULT_SITE_TITLE,
    description: DEFAULT_SITE_DESCRIPTION,
    canonicalPath: '/',
  });
}

export default async function HomePage() {
  const [todayResults, groups] = await Promise.all([
    loadTodayHomeResults(),
    Promise.resolve(getWeekdayGroups()),
  ]);
  const totalProvinces = getAllProvinces().length;
  const provinceOptions = getSortedProvinceOptions();
  const defaultHeroSlug =
    todayResults.todayGroup.provinces[0]?.slug ??
    provinceOptions[0]?.slug ??
    '';

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:space-y-10 sm:px-6 sm:py-12">
        <section className="border-b border-line pb-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-medium text-ink-muted sm:text-sm">
              Xổ số Kiến thiết Miền Nam · {totalProvinces} tỉnh thành · 7 ngày
              mở thưởng
            </p>
            <h1 className="text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Kết quả hôm nay và thống kê 21 đài XSMN
            </h1>
            <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
              Cập nhật bảng kết quả mở thưởng Miền Nam theo giờ Việt Nam, tra
              cứu bản đồ nhiệt tần suất loto 00–99, thống kê đầu đuôi Giải Đặc
              Biệt và top 20 lô gan từng đài.
            </p>
            <HomeProvincePicker
              options={provinceOptions}
              defaultSlug={defaultHeroSlug}
            />
          </div>
        </section>

        <TodayResults data={todayResults} />

        <WeekdayDirectory groups={groups} />

        <RandomnessNotice />
      </main>
    </div>
  );
}
