// app/do-ve-so/page.tsx — Server-rendered XSMN ticket checker (?ve=&ngay=&dai=), zero client JS
import type { Metadata } from 'next';
import Link from 'next/link';
import { getHcmClockSnapshot } from '@/lib/scraper/hcm-clock';
import { buildPageMetadata } from '@/lib/seo';
import { SiteHeader } from '../_components/SiteHeader';
import { TicketCheckerForm } from '../_components/TicketCheckerForm';
import { TicketNotice } from '../_components/TicketNotice';
import { TicketResultCard } from '../_components/TicketResultCard';
import { evaluateTicketQuery } from './evaluate-ticket';
import { parseTicketQuery, type TicketSearchParams } from './query-helpers';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: 'Dò vé số XSMN — Kiểm tra kết quả 9 giải chính · XSMN Thống Kê',
    description:
      'Dò vé số Miền Nam từ 2 đến 6 chữ số cuối theo ngày mở thưởng và đài quay chính thức, đối chiếu trực tiếp từ Giải 8 đến Giải Đặc Biệt.',
    canonicalPath: '/do-ve-so',
  });
}

interface TicketPageProps {
  searchParams: Promise<TicketSearchParams>;
}

export default async function TicketCheckerPage({
  searchParams,
}: TicketPageProps) {
  const query = await searchParams;
  const now = new Date();
  const todayDate = getHcmClockSnapshot(now).isoDate;
  const parsed = parseTicketQuery(query, todayDate);
  const outcome = await evaluateTicketQuery(parsed, now);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader activeNav="ticket" />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        <section className="space-y-2 border-b border-line pb-6">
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
            <span className="font-medium text-ink">Dò vé số</span>
          </nav>

          <h1 className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Dò vé số XSMN
          </h1>
          <p className="text-xs text-ink-secondary sm:text-sm">
            Nhập từ 2 đến 6 chữ số cuối của tờ vé để đối chiếu với bảng kết quả
            chính thức của từng đài Miền Nam theo ngày mở thưởng.
          </p>
        </section>

        <TicketCheckerForm
          todayDate={todayDate}
          selectedDate={parsed.activeDate}
          weekdayLabel={parsed.activeGroup.label}
          lineupProvinces={parsed.activeGroup.provinces}
          selectedProvinceSlug={parsed.selectedProvinceSlug}
          ticketValue={parsed.rawTicket}
        />

        <TicketResultCard outcome={outcome} />

        <TicketNotice />
      </main>
    </div>
  );
}
