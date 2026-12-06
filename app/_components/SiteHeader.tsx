import Link from 'next/link';
import {
  getSortedProvinceOptions,
  type ProvinceDayKey,
  type ProvinceRangeKey,
} from '@/lib/province-nav';
import { ProvinceQuickSelect } from './ProvinceQuickSelect';

interface SiteHeaderProps {
  activeSlug?: string;
  activeRange?: ProvinceRangeKey;
  activeDay?: ProvinceDayKey | null;
  activeNav?: 'home' | 'results' | 'ticket';
}

export function SiteHeader({
  activeSlug,
  activeRange,
  activeDay,
  activeNav,
}: SiteHeaderProps) {
  const isHome =
    !activeSlug && activeNav !== 'results' && activeNav !== 'ticket';
  const isResults = activeNav === 'results';
  const isTicket = activeNav === 'ticket';
  const provinceOptions = getSortedProvinceOptions();

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:gap-8 sm:px-6">
        <Link
          href="/"
          className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-primary transition-colors hover:text-primary-hover sm:text-lg"
        >
          XSMN Thống Kê
        </Link>

        <nav
          aria-label="Điều hướng nhanh"
          className="flex min-w-0 items-center gap-4 text-sm font-medium text-ink-secondary md:gap-6"
        >
          <Link
            href="/"
            className={`hidden shrink-0 whitespace-nowrap transition-colors hover:text-ink md:inline-flex ${
              isHome ? 'text-primary underline underline-offset-4' : ''
            }`}
          >
            21 đài XSMN
          </Link>
          <Link
            href="/ket-qua/thu-7"
            className={`hidden shrink-0 whitespace-nowrap transition-colors hover:text-ink md:inline-flex ${
              isResults ? 'text-primary underline underline-offset-4' : ''
            }`}
          >
            Kết quả theo thứ
          </Link>
          <Link
            href="/do-ve-so"
            className={`hidden shrink-0 whitespace-nowrap transition-colors hover:text-ink md:inline-flex ${
              isTicket ? 'text-primary underline underline-offset-4' : ''
            }`}
          >
            Dò vé số
          </Link>
          <ProvinceQuickSelect
            options={provinceOptions}
            activeSlug={activeSlug}
            activeRange={activeRange}
            activeDay={activeDay}
            variant="header"
          />
        </nav>

        <div className="shrink-0">
          {activeSlug || isResults || isTicket ? (
            <Link
              href="/"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-md border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
            >
              Tất cả 21 đài
            </Link>
          ) : (
            <Link
              href="/do-ve-so"
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
            >
              Dò vé số
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
