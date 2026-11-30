// app/_components/TodayResults.tsx — Home page section displaying today's XSMN status, table, and latest stored draw fallback
import Link from 'next/link';
import type { TodayDrawStatus, TodayHomeResults } from '@/lib/results';
import { AutoRefresh } from './AutoRefresh';
import { WeekdayResultsTable } from './WeekdayResultsTable';

interface TodayResultsProps {
  data: TodayHomeResults;
}

function formatViDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getBannerStyle(status: TodayDrawStatus): string {
  if (status === 'complete') {
    return 'border-ok-line bg-ok-soft text-ok-ink';
  }
  if (status === 'pending') {
    return 'border-pending-line bg-pending-soft text-pending-ink';
  }
  return 'border-line bg-surface-subtle text-ink-secondary';
}

function getBannerCopy(data: TodayHomeResults): {
  label: string;
  detail: string;
} {
  const { statusInfo, todayGroup, todayDate } = data;
  const dateVi = formatViDate(todayDate);
  const stored = statusInfo.storedProvinces.length;
  const expected = statusInfo.expectedProvinces.length;

  if (statusInfo.status === 'complete') {
    return {
      label: 'Đã cập nhật đầy đủ',
      detail: `Kết quả XSMN hôm nay (${todayGroup.label}, ${dateVi}) đã có đủ ${stored}/${expected} đài.`,
    };
  }

  if (statusInfo.status === 'pending') {
    return {
      label: 'Đang chờ kết quả hôm nay',
      detail: `Đã quá 16:15 giờ Việt Nam (${todayGroup.label}, ${dateVi}) — hiện lưu ${stored}/${expected} đài. Trang tự động làm mới mỗi 60 giây.`,
    };
  }

  return {
    label: 'Chưa đến giờ mở thưởng',
    detail: `Kỳ quay hôm nay (${todayGroup.label}, ${dateVi}) bắt đầu lúc 16:15 giờ Việt Nam với ${expected} đài: ${statusInfo.expectedProvinces.join(', ')}.`,
  };
}

export function TodayResults({ data }: TodayResultsProps) {
  const {
    todayDate,
    todayGroup,
    todayEntriesByProvince,
    statusInfo,
    fallbackDraw,
  } = data;
  const banner = getBannerCopy(data);
  const isComplete = statusInfo.status === 'complete';

  return (
    <section aria-labelledby="today-results-heading" className="space-y-4">
      <AutoRefresh enabled={statusInfo.status === 'pending'} />

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="today-results-heading"
          className="text-lg font-semibold tracking-tight text-ink sm:text-xl"
        >
          Kết quả XSMN hôm nay · {todayGroup.label}, {formatViDate(todayDate)}
        </h2>
        <Link
          href={`/ket-qua/${todayGroup.slug}`}
          className="shrink-0 whitespace-nowrap text-xs font-semibold text-primary transition-colors hover:text-primary-hover hover:underline sm:text-sm"
        >
          Xem lịch sử {todayGroup.label}
        </Link>
      </div>

      <div
        role="status"
        data-today-banner="true"
        data-today-status={statusInfo.status}
        className={`flex flex-col gap-1 rounded-lg border px-4 py-3 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:px-5 sm:text-sm ${getBannerStyle(statusInfo.status)}`}
      >
        <p className="leading-relaxed">
          <strong className="font-semibold">{banner.label}:</strong>{' '}
          {banner.detail}
        </p>
        <span className="shrink-0 whitespace-nowrap font-mono text-xs tabular-nums">
          {statusInfo.clockHcm}
        </span>
      </div>

      <WeekdayResultsTable
        date={todayDate}
        provinces={todayGroup.provinces}
        entriesByProvince={todayEntriesByProvince}
        heading={`Bảng kết quả hôm nay (${todayGroup.label})`}
        headingId="today-table-heading"
      />

      {!isComplete && fallbackDraw ? (
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold tracking-tight text-ink">
              Kỳ mở thưởng gần nhất đã lưu · {fallbackDraw.group.label},{' '}
              {formatViDate(fallbackDraw.date)}
            </h3>
            <Link
              href={`/ket-qua/${fallbackDraw.group.slug}?date=${fallbackDraw.date}`}
              className="shrink-0 whitespace-nowrap text-xs font-semibold text-primary transition-colors hover:text-primary-hover hover:underline"
            >
              Mở trang {fallbackDraw.group.label}
            </Link>
          </div>
          <WeekdayResultsTable
            date={fallbackDraw.date}
            provinces={fallbackDraw.group.provinces}
            entriesByProvince={fallbackDraw.entriesByProvince}
            heading={`Kết quả kỳ trước (${fallbackDraw.group.label})`}
            headingId="latest-stored-table-heading"
          />
        </div>
      ) : null}
    </section>
  );
}
