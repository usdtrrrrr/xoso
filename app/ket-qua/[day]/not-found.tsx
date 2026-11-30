import Link from 'next/link';
import { SiteHeader } from '../../_components/SiteHeader';

export default function WeekdayResultsNotFound() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader activeNav="results" />
      <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          Không tìm thấy ngày mở thưởng
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Đường dẫn hợp lệ là từ Thứ Hai đến Chủ Nhật (thu-2 đến thu-7 và
          chu-nhat).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/ket-qua/thu-7"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
          >
            Xem kết quả Thứ Bảy
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            Về trang chủ
          </Link>
        </div>
      </main>
    </div>
  );
}
