import Link from 'next/link';
import { getAllProvinces, getWeekdayGroups } from '@/lib/provinces';
import { RandomnessNotice } from './_components/RandomnessNotice';
import { SiteHeader } from './_components/SiteHeader';
import { WeekdayDirectory } from './_components/WeekdayDirectory';

export default function HomePage() {
  const groups = getWeekdayGroups();
  const totalProvinces = getAllProvinces().length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:space-y-10 sm:px-6 sm:py-12">
        <section className="border-b border-slate-200 pb-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              Xổ số Kiến thiết Miền Nam · {totalProvinces} tỉnh thành · 7 ngày
              mở thưởng
            </p>
            <h1 className="text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Thống kê tần suất loto và lô gan 21 đài XSMN
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Tra cứu bản đồ nhiệt tần suất 100 số loto (00–99) theo 30, 60, 90
              kỳ gần nhất hoặc toàn bộ lịch sử, cùng bảng xếp hạng top 20 lô gan
              cho từng đài quay Miền Nam.
            </p>
            <div className="pt-1">
              <Link
                href="/tp-hcm?range=30"
                className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Xem thống kê TP.HCM (30 kỳ)
              </Link>
            </div>
          </div>
        </section>

        <WeekdayDirectory groups={groups} />

        <RandomnessNotice />
      </main>
    </div>
  );
}
