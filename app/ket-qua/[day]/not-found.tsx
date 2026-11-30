import Link from 'next/link';
import { SiteHeader } from '../../_components/SiteHeader';

export default function WeekdayResultsNotFound() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader activeNav="results" />
      <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Không tìm thấy ngày mở thưởng
        </h1>
        <p className="mt-3 text-sm text-ink-secondary">
          Đường dẫn hợp lệ là từ Thứ Hai đến Chủ Nhật (thu-2 đến thu-7 và
          chu-nhat).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/ket-qua/thu-7"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Xem kết quả Thứ Bảy
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Về trang chủ
          </Link>
        </div>
      </main>
    </div>
  );
}
