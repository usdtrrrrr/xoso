// app/do-ve-so/page.tsx — Server-rendered XSMN ticket checker (?ve=&ngay=&dai=), zero client JS
import type { Metadata } from 'next';
import Link from 'next/link';
import { loadProvinceDateRows } from '@/lib/results';
import { getHcmClockSnapshot } from '@/lib/scraper/hcm-clock';
import { buildPageMetadata } from '@/lib/seo';
import {
  checkFutureDrawDate,
  checkTicket,
  InvalidTicketError,
  resolveEmptyDrawMessage,
  validateTicket6,
} from '@/lib/ticket';
import { SiteHeader } from '../_components/SiteHeader';
import { TicketCheckerForm } from '../_components/TicketCheckerForm';
import { TicketNotice } from '../_components/TicketNotice';
import {
  TicketResultCard,
  type TicketOutcome,
} from '../_components/TicketResultCard';
import {
  formatViDate,
  parseTicketQuery,
  type ParsedTicketQuery,
  type TicketSearchParams,
} from './query-helpers';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: 'Dò vé số XSMN — Kiểm tra kết quả 9 giải chính · XSMN Thống Kê',
    description:
      'Dò vé số Miền Nam 6 chữ số theo ngày mở thưởng và đài quay chính thức, đối chiếu trực tiếp từ Giải 8 đến Giải Đặc Biệt.',
    canonicalPath: '/do-ve-so',
  });
}

interface TicketPageProps {
  searchParams: Promise<TicketSearchParams>;
}

async function evaluateTicketQuery(
  parsed: ParsedTicketQuery,
  now: Date,
): Promise<TicketOutcome> {
  const {
    rawDate,
    rawDai,
    rawTicket,
    isDateSwitchOnly,
    activeDate,
    activeGroup,
    dateFormatValid,
    matchedInLineup,
    matchedAnyProvince,
  } = parsed;

  if (!dateFormatValid) {
    return {
      kind: 'error',
      message: `Ngày mở thưởng "${rawDate}" không hợp lệ. Vui lòng nhập đúng định dạng YYYY-MM-DD.`,
    };
  }
  if (checkFutureDrawDate(activeDate, now).isFuture) {
    return {
      kind: 'error',
      message: `Ngày ${formatViDate(activeDate)} là ngày trong tương lai, chưa có kỳ mở thưởng để dò vé.`,
    };
  }
  if (isDateSwitchOnly) {
    return { kind: 'idle' };
  }
  if (rawDai && !matchedInLineup) {
    const label = matchedAnyProvince ? matchedAnyProvince.name : rawDai;
    const lineupList = activeGroup.provinces.map((p) => p.name).join(', ');
    return {
      kind: 'error',
      message: `Đài ${label} không thuộc lịch mở thưởng ${activeGroup.label} (${formatViDate(activeDate)}). Các đài quay ngày này gồm: ${lineupList}.`,
    };
  }
  if (!rawTicket) {
    return { kind: 'idle' };
  }
  if (!matchedInLineup) {
    return {
      kind: 'error',
      message: `Vui lòng chọn một đài thuộc lịch mở thưởng ${activeGroup.label} (${formatViDate(activeDate)}).`,
    };
  }

  try {
    const cleanTicket = validateTicket6(rawTicket);
    const rows = await loadProvinceDateRows(matchedInLineup.name, activeDate);
    if (rows.length === 0) {
      return {
        kind: 'error',
        message: resolveEmptyDrawMessage({
          chosenDate: activeDate,
          provinceName: matchedInLineup.name,
          now,
          lineupRows: rows,
        }),
      };
    }
    const result = checkTicket(cleanTicket, rows);
    return {
      kind: 'checked',
      provinceName: matchedInLineup.name,
      date: activeDate,
      weekdayLabel: activeGroup.label,
      result,
    };
  } catch (error: unknown) {
    if (error instanceof InvalidTicketError) {
      return {
        kind: 'error',
        message: `Số vé "${rawTicket}" không hợp lệ. Vui lòng nhập đúng 6 chữ số (từ 000000 đến 999999).`,
      };
    }
    return {
      kind: 'error',
      message:
        'Không thể tải dữ liệu kết quả để dò vé. Vui lòng thử lại sau.',
    };
  }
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
            Đối chiếu dãy 6 chữ số với bảng kết quả chính thức của từng đài Miền
            Nam theo ngày mở thưởng.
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
