import { buildDrawKey, type DrawEntry } from '@/lib/db';
import { ALL_LOTO_NUMBERS, extractLoto } from './loto-helpers';
import type {
  SpecialPrizeDraw,
  SpecialPrizeOptions,
  SpecialPrizeResult,
  StatsWeekdayFilter,
  StatsWeekdayIndex,
  StatsWeekdayName,
} from './types';

const DIGITS: readonly string[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const LATEST_LIMIT = 10;

const INDEX_TO_NAME: Readonly<Record<StatsWeekdayIndex, StatsWeekdayName>> = {
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
};

const NAME_TO_INDEX: Readonly<Record<StatsWeekdayName, StatsWeekdayIndex>> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function resolveWeekday(
  weekday: StatsWeekdayFilter | undefined,
): { index: StatsWeekdayIndex; name: StatsWeekdayName } | null {
  if (weekday === undefined) return null;
  if (typeof weekday === 'number') {
    const name = INDEX_TO_NAME[weekday];
    if (!name) {
      throw new Error(`Invalid weekday index: ${String(weekday)}`);
    }
    return { index: weekday, name };
  }
  const index = NAME_TO_INDEX[weekday];
  if (index === undefined) {
    throw new Error(`Invalid weekday name: ${String(weekday)}`);
  }
  return { index, name: weekday };
}

function getIsoWeekdayIndex(isoDate: string): StatsWeekdayIndex | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }
  return utc.getUTCDay() as StatsWeekdayIndex;
}

function createZeroMap(keys: readonly string[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const key of keys) {
    map[key] = 0;
  }
  return map;
}

/**
 * Pure statistical analysis of Special Prize (prize === 'DB') entries using
 * the last two digits: head (tens), tail (units), sum ((head + tail) mod 10),
 * 2-digit counts (00-99), and latest 10 DB numbers with dates.
 */
export function specialPrizeStats(
  entries: readonly DrawEntry[],
  options: SpecialPrizeOptions = {},
): SpecialPrizeResult {
  const targetProvince = options.province?.trim() || null;
  const targetWeekday = resolveWeekday(options.weekday);

  const deduped = new Map<string, DrawEntry>();
  for (const entry of entries) {
    if (entry.prize !== 'DB') continue;
    const province = entry.province.trim();
    if (targetProvince && province !== targetProvince) continue;
    if (targetWeekday && getIsoWeekdayIndex(entry.date) !== targetWeekday.index) {
      continue;
    }
    deduped.set(buildDrawKey(entry), { ...entry, province });
  }

  const sorted = Array.from(deduped.values()).sort((a, b) =>
    a.date !== b.date
      ? a.date.localeCompare(b.date)
      : a.province !== b.province
        ? a.province.localeCompare(b.province)
        : a.position - b.position,
  );

  const validDraws: SpecialPrizeDraw[] = [];
  for (const entry of sorted) {
    const loto = extractLoto(entry.number);
    if (loto === null) continue;
    const head = Number.parseInt(loto[0], 10);
    const tail = Number.parseInt(loto[1], 10);
    validDraws.push({
      date: entry.date,
      province: entry.province,
      number: entry.number.trim(),
      loto,
      head,
      tail,
      sum: (head + tail) % 10,
    });
  }

  let selected = validDraws;
  if (options.lastDraws !== undefined) {
    const limit = Math.floor(options.lastDraws);
    selected = limit <= 0 ? [] : validDraws.slice(-limit);
  }

  const head = createZeroMap(DIGITS);
  const tail = createZeroMap(DIGITS);
  const sum = createZeroMap(DIGITS);
  const twoDigit = createZeroMap(ALL_LOTO_NUMBERS);

  for (const draw of selected) {
    head[String(draw.head)] += 1;
    tail[String(draw.tail)] += 1;
    sum[String(draw.sum)] += 1;
    twoDigit[draw.loto] += 1;
  }

  const latest = selected.slice(-LATEST_LIMIT).reverse();
  const fromDate = selected.length > 0 ? selected[0].date : null;
  const toDate = selected.length > 0 ? selected[selected.length - 1].date : null;

  return {
    province: targetProvince,
    weekday: targetWeekday?.name ?? null,
    drawsCounted: selected.length,
    fromDate,
    toDate,
    head,
    tail,
    sum,
    twoDigit,
    latest,
  };
}
