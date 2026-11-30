import Link from 'next/link';
import { SiteHeader } from '../_components/SiteHeader';

export default function ProvinceNotFound() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          Không tìm thấy đài xổ số
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Đường dẫn đài không nằm trong danh sách 21 đài Xổ số Kiến thiết Miền
          Nam.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
          >
            Quay về danh sách 21 đài
          </Link>
        </div>
      </main>
    </div>
  );
}
