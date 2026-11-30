// lib/results/status.ts — Pure Asia/Ho_Chi_Minh clock status resolver for today's XSMN draw
import type { DrawEntry } from '@/lib/db';
import { getHcmClockSnapshot } from '@/lib/scraper/hcm-clock';
import { normalizeProvinceKey } from '@/lib/scraper/normalize';
import {
  getMissingLineupProvinces,
  getWeekdayIndex,
  getWeekdayLineup,
} from '@/lib/scraper/schedule';
import type { TodayDrawStatus, TodayStatusInfo } from './types';

const DRAW_START_HOUR_ICT = 16;
const DRAW_START_MINUTE_ICT = 15;
const MIN_ROWS_PER_PROVINCE = 18;

function isAfterDrawStartIct(hour: number, minute: number): boolean {
  return (
    hour > DRAW_START_HOUR_ICT ||
    (hour === DRAW_START_HOUR_ICT && minute >= DRAW_START_MINUTE_ICT)
  );
}

/**
 * Pure status classifier for today's XSMN draw in Asia/Ho_Chi_Minh time:
 * - "complete": every province in today's weekday lineup has all 18 rows stored
 * - "pending": clock is at/after 16:15 ICT and lineup is incomplete
 * - "not-yet": clock is before 16:15 ICT and lineup is incomplete
 */
export function getTodayStatus(
  now: Date,
  rows: readonly DrawEntry[],
): TodayStatusInfo {
  const snapshot = getHcmClockSnapshot(now);
  const todayDate = snapshot.isoDate;
  const weekday = getWeekdayIndex(todayDate);
  const expectedProvinces = getWeekdayLineup(todayDate);

  const countsByProvinceKey = new Map<string, number>();
  for (const entry of rows) {
    if (entry.date !== todayDate) continue;
    const key = normalizeProvinceKey(entry.province);
    countsByProvinceKey.set(key, (countsByProvinceKey.get(key) ?? 0) + 1);
  }

  const missingProvinces = getMissingLineupProvinces(
    todayDate,
    countsByProvinceKey,
    MIN_ROWS_PER_PROVINCE,
  );
  const missingKeySet = new Set(
    missingProvinces.map((name) => normalizeProvinceKey(name)),
  );
  const storedProvinces = expectedProvinces.filter(
    (name) => !missingKeySet.has(normalizeProvinceKey(name)),
  );

  let status: TodayDrawStatus;
  if (missingProvinces.length === 0) {
    status = 'complete';
  } else if (isAfterDrawStartIct(snapshot.hour, snapshot.minute)) {
    status = 'pending';
  } else {
    status = 'not-yet';
  }

  return {
    status,
    todayDate,
    weekday,
    clockHcm: snapshot.formatted,
    expectedProvinces,
    storedProvinces,
    missingProvinces,
  };
}
