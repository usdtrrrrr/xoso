import { normalizeProvinceKey } from './normalize';

export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const WEEKDAY_NAMES: Readonly<Record<WeekdayIndex, string>> = {
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
};

/**
 * Canonical XSMN weekday draw lineup (0 = Sunday .. 6 = Saturday).
 */
export const XSMN_WEEKDAY_LINEUP: Readonly<
  Record<WeekdayIndex, readonly string[]>
> = {
  0: ['Tiền Giang', 'Kiên Giang', 'Đà Lạt'],
  1: ['TP.HCM', 'Đồng Tháp', 'Cà Mau'],
  2: ['Bến Tre', 'Vũng Tàu', 'Bạc Liêu'],
  3: ['Đồng Nai', 'Cần Thơ', 'Sóc Trăng'],
  4: ['Tây Ninh', 'An Giang', 'Bình Thuận'],
  5: ['Vĩnh Long', 'Bình Dương', 'Trà Vinh'],
  6: ['TP.HCM', 'Long An', 'Bình Phước', 'Hậu Giang'],
};

export interface LineupComparison {
  matches: boolean;
  weekday: string;
  expected: readonly string[];
  actual: string[];
  missing: string[];
  unexpected: string[];
}

export function getWeekdayIndex(isoDate: string): WeekdayIndex {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    throw new Error(`Invalid ISO date "${isoDate}". Expected YYYY-MM-DD.`);
  }
  const [, yearStr, monthStr, dayStr] = match;
  const year = Number.parseInt(yearStr, 10);
  const month = Number.parseInt(monthStr, 10);
  const day = Number.parseInt(dayStr, 10);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date "${isoDate}".`);
  }
  return utc.getUTCDay() as WeekdayIndex;
}

export function getWeekdayName(isoDate: string): string {
  return WEEKDAY_NAMES[getWeekdayIndex(isoDate)];
}

export function getWeekdayLineup(isoDate: string): readonly string[] {
  return XSMN_WEEKDAY_LINEUP[getWeekdayIndex(isoDate)];
}

export function getAllScheduledProvinces(): string[] {
  const unique = new Set<string>();
  for (const provinces of Object.values(XSMN_WEEKDAY_LINEUP)) {
    for (const province of provinces) {
      unique.add(province);
    }
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b, 'vi'));
}

export function isProvinceScheduledOnDate(
  isoDate: string,
  province: string,
): boolean {
  const targetKey = normalizeProvinceKey(province);
  return getWeekdayLineup(isoDate).some(
    (expected) => normalizeProvinceKey(expected) === targetKey,
  );
}

/**
 * Compares the actual provinces parsed/stored for a date against that weekday's
 * canonical XSMN lineup (order-independent, diacritic/punctuation normalized).
 */
export function compareLineup(
  isoDate: string,
  actualProvinces: readonly string[],
): LineupComparison {
  const weekday = getWeekdayName(isoDate);
  const expected = getWeekdayLineup(isoDate);
  const expectedKeys = new Map<string, string>(
    expected.map((name) => [normalizeProvinceKey(name), name]),
  );

  const actualKeys = new Set<string>();
  const unexpected: string[] = [];

  for (const province of actualProvinces) {
    const key = normalizeProvinceKey(province);
    actualKeys.add(key);
    if (!expectedKeys.has(key)) {
      unexpected.push(province);
    }
  }

  const missing: string[] = [];
  for (const [key, canonicalName] of expectedKeys.entries()) {
    if (!actualKeys.has(key)) {
      missing.push(canonicalName);
    }
  }

  const matches =
    missing.length === 0 &&
    unexpected.length === 0 &&
    actualProvinces.length === expected.length;

  return {
    matches,
    weekday,
    expected,
    actual: [...actualProvinces],
    missing,
    unexpected,
  };
}

/**
 * Returns the expected lineup provinces that do not yet have at least
 * `minRowsPerProvince` stored rows for `isoDate`.
 */
export function getMissingLineupProvinces(
  isoDate: string,
  storedByProvinceKey: ReadonlyMap<string, number> | undefined,
  minRowsPerProvince = 18,
): string[] {
  const expected = getWeekdayLineup(isoDate);
  return expected.filter((province) => {
    const count = storedByProvinceKey?.get(normalizeProvinceKey(province)) ?? 0;
    return count < minRowsPerProvince;
  });
}

/**
 * A date is complete only when every province in that weekday's lineup is stored.
 */
export function isDateLineupStored(
  isoDate: string,
  storedByProvinceKey: ReadonlyMap<string, number> | undefined,
  minRowsPerProvince = 18,
): boolean {
  return (
    getMissingLineupProvinces(isoDate, storedByProvinceKey, minRowsPerProvince)
      .length === 0
  );
}
