import Link from 'next/link';
import { SiteHeader } from '../_components/SiteHeader';

export default function ProvinceNotFound() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Không tìm thấy đài xổ số
        </h1>
        <p className="mt-3 text-sm text-ink-secondary">
          Đường dẫn đài không nằm trong danh sách 21 đài Xổ số Kiến thiết Miền
          Nam.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Quay về danh sách 21 đài
          </Link>
        </div>
      </main>
    </div>
  );
}
