// app/do-ve-so/query-helpers.ts — Pure query-parameter parsing and schedule validation helpers for /do-ve-so
import {
  getAllProvinces,
  getWeekdayGroups,
  type ProvinceInfo,
  type WeekdayGroup,
} from '@/lib/provinces';
import { normalizeProvinceKey } from '@/lib/scraper/normalize';
import { getWeekdayIndex } from '@/lib/scraper/schedule';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface TicketSearchParams {
  ve?: string | string[];
  ngay?: string | string[];
  dai?: string | string[];
  doiNgay?: string | string[];
}

export interface ParsedTicketQuery {
  rawDate: string;
  rawDai: string;
  rawTicket: string;
  isDateSwitchOnly: boolean;
  activeDate: string;
  activeGroup: WeekdayGroup;
  dateFormatValid: boolean;
  matchedInLineup: ProvinceInfo | null;
  matchedAnyProvince: ProvinceInfo | null;
  selectedProvinceSlug: string;
}

export function firstParam(raw: string | string[] | undefined): string {
  return (Array.isArray(raw) ? raw[0] : raw ?? '').trim();
}

export function formatViDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getGroupForIsoDate(isoDate: string): WeekdayGroup | null {
  if (!ISO_DATE_RE.test(isoDate)) return null;
  try {
    const weekday = getWeekdayIndex(isoDate);
    return getWeekdayGroups().find((g) => g.weekday === weekday) ?? null;
  } catch {
    return null;
  }
}

export function resolveProvinceInput(
  rawDai: string,
  candidates: readonly ProvinceInfo[],
): ProvinceInfo | null {
  if (!rawDai) return null;
  const lower = rawDai.toLowerCase();
  const normalized = normalizeProvinceKey(rawDai);
  return (
    candidates.find(
      (p) => p.slug === lower || normalizeProvinceKey(p.name) === normalized,
    ) ?? null
  );
}

export function parseTicketQuery(
  query: TicketSearchParams,
  todayDate: string,
): ParsedTicketQuery {
  const todayGroup = getGroupForIsoDate(todayDate) ?? getWeekdayGroups()[0];
  const rawDate = firstParam(query.ngay);
  const rawDai = firstParam(query.dai);
  const rawTicket = firstParam(query.ve);
  const isDateSwitchOnly = firstParam(query.doiNgay) === '1';

  const dateToUse = rawDate || todayDate;
  const parsedGroup = getGroupForIsoDate(dateToUse);
  const activeGroup = parsedGroup ?? todayGroup;
  const activeDate = parsedGroup ? dateToUse : todayDate;

  const matchedInLineup = resolveProvinceInput(rawDai, activeGroup.provinces);
  const matchedAnyProvince = resolveProvinceInput(rawDai, getAllProvinces());
  const selectedProvinceSlug =
    matchedInLineup?.slug ?? activeGroup.provinces[0]?.slug ?? '';

  return {
    rawDate,
    rawDai,
    rawTicket,
    isDateSwitchOnly,
    activeDate,
    activeGroup,
    dateFormatValid: !rawDate || parsedGroup !== null,
    matchedInLineup,
    matchedAnyProvince,
    selectedProvinceSlug,
  };
}
