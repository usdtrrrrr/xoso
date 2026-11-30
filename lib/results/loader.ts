// lib/results/loader.ts — Shared cached per-province results loader (never calls getAll)
import {
  getDrawRepository,
  type DrawEntry,
  type DrawRepository,
} from '@/lib/db';
import { getWeekdayGroups, type WeekdayGroup } from '@/lib/provinces';
import { getHcmClockSnapshot } from '@/lib/scraper/hcm-clock';
import { getWeekdayIndex, type WeekdayIndex } from '@/lib/scraper/schedule';
import { getTodayStatus } from './status';
import type {
  LineupDateResults,
  TodayHomeResults,
  WeekdayResultsBundle,
} from './types';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function getGroupByWeekday(weekday: WeekdayIndex): WeekdayGroup {
  const group = getWeekdayGroups().find((item) => item.weekday === weekday);
  if (!group) {
    throw new Error(`Missing weekday group for weekday index ${weekday}`);
  }
  return group;
}

function isDateOnWeekday(isoDate: string, targetWeekday: WeekdayIndex): boolean {
  if (!ISO_DATE_RE.test(isoDate)) return false;
  try {
    return getWeekdayIndex(isoDate) === targetWeekday;
  } catch {
    return false;
  }
}

/**
 * Loads all stored rows for a specific ISO date by querying only that date's
 * scheduled lineup provinces via the cached repository (never getAll).
 */
export async function loadLineupResultsForDate(
  isoDate: string,
  repository: DrawRepository = getDrawRepository(),
): Promise<LineupDateResults> {
  const weekday = getWeekdayIndex(isoDate);
  const group = getGroupByWeekday(weekday);

  const perProvince = await Promise.all(
    group.provinces.map(async (province) => {
      const entries = await repository.query({
        province: province.name,
        fromDate: isoDate,
        toDate: isoDate,
      });
      return { provinceName: province.name, entries };
    }),
  );

  const entriesByProvince = new Map<string, DrawEntry[]>();
  const rows: DrawEntry[] = [];
  for (const item of perProvince) {
    entriesByProvince.set(item.provinceName, item.entries);
    rows.push(...item.entries);
  }

  return { date: isoDate, group, rows, entriesByProvince };
}

/**
 * Loads all stored weekday dates and the selected date's lineup rows for
 * app/ket-qua/[day]/page.tsx using per-province cached queries only.
 */
export async function loadWeekdayPageResults(
  group: WeekdayGroup,
  requestedDate: string | null,
  repository: DrawRepository = getDrawRepository(),
): Promise<WeekdayResultsBundle> {
  const perProvince = await Promise.all(
    group.provinces.map(async (province) => {
      const allRows = await repository.query({ province: province.name });
      const weekdayRows = allRows.filter((entry) =>
        isDateOnWeekday(entry.date, group.weekday),
      );
      return { provinceName: province.name, entries: weekdayRows };
    }),
  );

  const dateSet = new Set<string>();
  for (const item of perProvince) {
    for (const entry of item.entries) {
      dateSet.add(entry.date);
    }
  }
  const availableDates = Array.from(dateSet).sort();
  const latestDate =
    availableDates.length > 0
      ? availableDates[availableDates.length - 1]
      : null;

  const isRequestedFound =
    requestedDate !== null && availableDates.includes(requestedDate);
  const selectedDate = requestedDate
    ? isRequestedFound
      ? requestedDate
      : null
    : latestDate;

  const selectedIndex = selectedDate
    ? availableDates.indexOf(selectedDate)
    : -1;
  const prevDate = selectedIndex > 0 ? availableDates[selectedIndex - 1] : null;
  const nextDate =
    selectedIndex >= 0 && selectedIndex < availableDates.length - 1
      ? availableDates[selectedIndex + 1]
      : null;

  const entriesByProvince = new Map<string, DrawEntry[]>();
  if (selectedDate) {
    for (const item of perProvince) {
      entriesByProvince.set(
        item.provinceName,
        item.entries.filter((entry) => entry.date === selectedDate),
      );
    }
  }

  return {
    group,
    availableDates,
    latestDate,
    selectedDate,
    prevDate,
    nextDate,
    entriesByProvince,
  };
}

/**
 * Loads today's lineup rows, classifies status via Asia/Ho_Chi_Minh clock, and
 * when incomplete also loads the latest stored earlier draw (per-province only).
 */
export async function loadTodayHomeResults(
  now: Date = new Date(),
  repository: DrawRepository = getDrawRepository(),
): Promise<TodayHomeResults> {
  const todayDate = getHcmClockSnapshot(now).isoDate;
  const todayResult = await loadLineupResultsForDate(todayDate, repository);
  const statusInfo = getTodayStatus(now, todayResult.rows);

  let fallbackDraw: LineupDateResults | null = null;
  if (statusInfo.status !== 'complete') {
    const latestByProvince = await repository.getLatestDatesByProvince();
    const earlierDates = Object.values(latestByProvince)
      .filter((date) => ISO_DATE_RE.test(date) && date < todayDate)
      .sort();
    const latestEarlierDate =
      earlierDates.length > 0 ? earlierDates[earlierDates.length - 1] : null;
    if (latestEarlierDate) {
      fallbackDraw = await loadLineupResultsForDate(
        latestEarlierDate,
        repository,
      );
    }
  }

  return {
    todayDate,
    todayGroup: todayResult.group,
    todayRows: todayResult.rows,
    todayEntriesByProvince: todayResult.entriesByProvince,
    statusInfo,
    fallbackDraw,
  };
}
