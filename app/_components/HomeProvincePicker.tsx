'use client';
// app/_components/HomeProvincePicker.tsx — Inline 21-province + draw range selector for the home hero
import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  DRAW_RANGE_OPTIONS,
  buildProvinceStatsHref,
  type ProvincePickerOption,
  type ProvinceRangeKey,
} from '@/lib/province-nav';

interface HomeProvincePickerProps {
  options: readonly ProvincePickerOption[];
  defaultSlug: string;
}

export function HomeProvincePicker({
  options,
  defaultSlug,
}: HomeProvincePickerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const initialSlug =
    options.find((opt) => opt.slug === defaultSlug)?.slug ??
    options[0]?.slug ??
    '';

  const [selectedSlug, setSelectedSlug] = useState<string>(initialSlug);
  const [selectedRange, setSelectedRange] = useState<ProvinceRangeKey>('30');

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!selectedSlug) return;
    const href = buildProvinceStatsHref({
      slug: selectedSlug,
      range: selectedRange,
    });
    startTransition(() => {
      router.push(href);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Chọn đài và số kỳ để xem thống kê"
      data-province-picker="hero"
      className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-end"
    >
      <div className="min-w-0 flex-1 space-y-1 sm:max-w-[260px]">
        <label
          htmlFor="hero-province-select"
          className="block text-xs font-semibold text-ink-secondary"
        >
          Chọn tỉnh / đài (21 đài)
        </label>
        <select
          id="hero-province-select"
          name="province"
          value={selectedSlug}
          onChange={(e) => setSelectedSlug(e.target.value)}
          className="min-h-[44px] w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {options.map((option) => (
            <option key={option.slug} value={option.slug}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1 sm:w-[132px]">
        <label
          htmlFor="hero-range-select"
          className="block text-xs font-semibold text-ink-secondary"
        >
          Phạm vi
        </label>
        <select
          id="hero-range-select"
          name="range"
          value={selectedRange}
          onChange={(e) => setSelectedRange(e.target.value as ProvinceRangeKey)}
          className="min-h-[44px] w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {DRAW_RANGE_OPTIONS.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={isPending || !selectedSlug}
        className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
      >
        {isPending ? 'Đang mở…' : 'Xem thống kê'}
      </button>
    </form>
  );
}
