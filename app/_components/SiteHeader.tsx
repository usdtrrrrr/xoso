import Link from 'next/link';

interface SiteHeaderProps {
  activeSlug?: string;
  activeNav?: 'home' | 'results';
}

const QUICK_PROVINCES = [
  { label: 'TP.HCM', slug: 'tp-hcm' },
  { label: 'Đồng Nai', slug: 'dong-nai' },
  { label: 'Cần Thơ', slug: 'can-tho' },
] as const;

export function SiteHeader({ activeSlug, activeNav }: SiteHeaderProps) {
  const isHome = !activeSlug && activeNav !== 'results';
  const isResults = activeNav === 'results';

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-slate-950 transition-colors hover:text-teal-700 sm:text-lg"
        >
          XSMN Thống Kê
        </Link>

        <nav
          aria-label="Điều hướng nhanh"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
        >
          <Link
            href="/"
            className={`shrink-0 whitespace-nowrap transition-colors hover:text-slate-950 ${
              isHome ? 'text-slate-950 underline underline-offset-4' : ''
            }`}
          >
            21 đài XSMN
          </Link>
          <Link
            href="/ket-qua/thu-7"
            className={`shrink-0 whitespace-nowrap transition-colors hover:text-slate-950 ${
              isResults ? 'text-teal-700 underline underline-offset-4' : ''
            }`}
          >
            Kết quả theo thứ
          </Link>
          {QUICK_PROVINCES.map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}`}
              className={`shrink-0 whitespace-nowrap transition-colors hover:text-slate-950 ${
                activeSlug === item.slug
                  ? 'text-teal-700 underline underline-offset-4'
                  : ''
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="shrink-0">
          {activeSlug || isResults ? (
            <Link
              href="/"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-sm"
            >
              Tất cả 21 đài
            </Link>
          ) : (
            <Link
              href="/tp-hcm?range=30"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-md bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-sm"
            >
              Xem TP.HCM
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
