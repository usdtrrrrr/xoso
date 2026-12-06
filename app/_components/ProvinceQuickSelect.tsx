'use client';
// app/_components/ProvinceQuickSelect.tsx — 21-province quick-jump selector for header and province stats toolbar
import { useTransition, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  buildProvinceStatsHref,
  type ProvinceDayKey,
  type ProvincePickerOption,
  type ProvinceRangeKey,
} from '@/lib/province-nav';

interface ProvinceQuickSelectProps {
  options: readonly ProvincePickerOption[];
  activeSlug?: string;
  activeRange?: ProvinceRangeKey;
  activeDay?: ProvinceDayKey | null;
  variant: 'header' | 'toolbar';
}

export function ProvinceQuickSelect({
  options,
  activeSlug,
  activeRange,
  activeDay,
  variant,
}: ProvinceQuickSelectProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleChange(event: ChangeEvent<HTMLSelectElement>): void {
    const nextSlug = event.target.value;
    if (!nextSlug || nextSlug === activeSlug) return;

    const target = options.find((opt) => opt.slug === nextSlug);
    const href = buildProvinceStatsHref({
      slug: nextSlug,
      range: activeRange,
      day: activeDay,
      targetWeekdays: target?.weekdays,
    });

    startTransition(() => {
      router.push(href);
    });
  }

  const isHeader = variant === 'header';

  return (
    <div
      data-province-picker={variant}
      className={
        isHeader
          ? 'min-w-0 shrink'
          : 'flex items-center gap-2'
      }
    >
      <label
        htmlFor={`province-select-${variant}`}
        className={
          isHeader
            ? 'sr-only'
            : 'shrink-0 whitespace-nowrap text-xs font-semibold text-ink-secondary sm:text-sm'
        }
      >
        Chuyển đài
      </label>
      <select
        id={`province-select-${variant}`}
        aria-label="Chọn đài để xem thống kê"
        value={activeSlug ?? ''}
        disabled={isPending}
        onChange={handleChange}
        className={
          isHeader
            ? 'min-h-[40px] w-full max-w-[160px] truncate rounded-md border border-line-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 sm:max-w-[190px] sm:text-sm'
            : 'min-h-[44px] min-w-[190px] rounded-md border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 sm:text-sm'
        }
      >
        {!activeSlug ? (
          <option value="" disabled>
            Thống kê đài…
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.slug} value={option.slug}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
