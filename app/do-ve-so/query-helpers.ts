// app/do-ve-so/query-helpers.ts — Pure query-parameter parsing, schedule validation, and soft hint messages for /do-ve-so
import {
  getAllProvinces,
  getWeekdayGroups,
  type ProvinceInfo,
  type WeekdayGroup,
} from '@/lib/provinces';
import { normalizeProvinceKey } from '@/lib/scraper/normalize';
import { getWeekdayIndex } from '@/lib/scraper/schedule';
import {
  parseTicketInput,
  type TicketInputParseResult,
} from '@/lib/ticket';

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
  parsedTicket: TicketInputParseResult | null;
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

export function buildTicketInputHint(
  failed: Extract<TicketInputParseResult, { ok: false }>,
): string {
  switch (failed.issue) {
    case 'too_short':
      if (failed.digits.length === 0) {
        return 'Nhập từ 2 đến 6 chữ số cuối của tờ vé (khoảng trắng và dấu gạch ngang sẽ được tự động bỏ qua) để dò kết quả.';
      }
      return `Vui lòng nhập ít nhất 2 chữ số cuối (từ 2 đến 6 chữ số) để dò vé — bạn mới nhập "${failed.raw}" (1 chữ số).`;
    case 'non_digit':
      return `Số vé chỉ gồm chữ số 0–9 (có thể ngăn cách bằng khoảng trắng hoặc dấu gạch ngang). Vui lòng bỏ ký tự chữ hoặc ký hiệu trong "${failed.raw}".`;
    case 'too_long':
      return `Vé số Miền Nam chỉ có tối đa 6 chữ số (bạn đã nhập ${failed.digits.length} chữ số: "${failed.raw}"). Vui lòng nhập từ 2 đến 6 chữ số cuối.`;
    case 'empty':
      return '';
  }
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
    parsedTicket: rawTicket ? parseTicketInput(rawTicket) : null,
    isDateSwitchOnly,
    activeDate,
    activeGroup,
    dateFormatValid: !rawDate || parsedGroup !== null,
    matchedInLineup,
    matchedAnyProvince,
    selectedProvinceSlug,
  };
}
