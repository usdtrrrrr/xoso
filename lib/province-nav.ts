// lib/province-nav.ts — Shared 21-province sorted picker options & range-preserving URL helpers
import { getAllProvinces } from '@/lib/provinces';
import type { WeekdayIndex } from '@/lib/scraper/schedule';
import type { StatsWeekdayName } from '@/lib/stats';

export type ProvinceRangeKey = '30' | '60' | '90' | 'all';
export type ProvinceDayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface ProvincePickerOption {
  slug: string;
  name: string;
  label: string;
  weekdays: readonly WeekdayIndex[];
}

const SHORT_WEEKDAY_LABEL: Readonly<Record<WeekdayIndex, string>> = {
  1: 'T2',
  2: 'T3',
  3: 'T4',
  4: 'T5',
  5: 'T6',
  6: 'T7',
  0: 'CN',
};

const DAY_KEY_TO_WEEKDAY_INDEX: Readonly<Record<ProvinceDayKey, WeekdayIndex>> = {
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
  sun: 0,
};

export const DAY_PARAM_TO_STATS_WEEKDAY: Readonly<
  Record<ProvinceDayKey, StatsWeekdayName>
> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

export const DRAW_RANGE_OPTIONS: readonly {
  key: ProvinceRangeKey;
  label: string;
}[] = [
  { key: '30', label: '30 kỳ' },
  { key: '60', label: '60 kỳ' },
  { key: '90', label: '90 kỳ' },
  { key: 'all', label: 'Tất cả' },
];

const SORTED_OPTIONS: readonly ProvincePickerOption[] = getAllProvinces()
  .map((province) => {
    const shortDays = province.weekdays
      .map((day) => SHORT_WEEKDAY_LABEL[day])
      .join(', ');
    return {
      slug: province.slug,
      name: province.name,
      label: `${province.name} (${shortDays})`,
      weekdays: province.weekdays,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'vi'));

export function getSortedProvinceOptions(): readonly ProvincePickerOption[] {
  return SORTED_OPTIONS;
}

export function parseProvinceRangeParam(
  raw: string | string[] | undefined,
): { key: ProvinceRangeKey; lastDraws: number | undefined } {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim().toLowerCase();
  if (value === '30') return { key: '30', lastDraws: 30 };
  if (value === '60') return { key: '60', lastDraws: 60 };
  if (value === '90') return { key: '90', lastDraws: 90 };
  return { key: 'all', lastDraws: undefined };
}

export function parseProvinceDayParam(raw: string | string[] | undefined): {
  key: ProvinceDayKey | null;
  weekday: StatsWeekdayName | undefined;
} {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim().toLowerCase();
  if (value && value in DAY_PARAM_TO_STATS_WEEKDAY) {
    const key = value as ProvinceDayKey;
    return { key, weekday: DAY_PARAM_TO_STATS_WEEKDAY[key] };
  }
  return { key: null, weekday: undefined };
}

export interface ProvinceStatsHrefInput {
  slug: string;
  range?: ProvinceRangeKey;
  day?: ProvinceDayKey | null;
  targetWeekdays?: readonly WeekdayIndex[];
}

/**
 * Builds a province statistics URL, preserving the selected draw range and
 * forwarding the weekday filter only when the target province draws on that day.
 */
export function buildProvinceStatsHref({
  slug,
  range,
  day,
  targetWeekdays,
}: ProvinceStatsHrefInput): string {
  const params = new URLSearchParams();
  if (range && range !== 'all') {
    params.set('range', range);
  }
  if (day) {
    const dayIndex = DAY_KEY_TO_WEEKDAY_INDEX[day];
    if (!targetWeekdays || targetWeekdays.includes(dayIndex)) {
      params.set('day', day);
    }
  }
  const qs = params.toString();
  return qs ? `/${slug}?${qs}` : `/${slug}`;
}
