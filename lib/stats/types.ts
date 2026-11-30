import type { PrizeCode } from '@/lib/db';

export interface StatsFilter {
  province?: string;
  fromDate?: string;
  toDate?: string;
  prize?: PrizeCode;
}

export interface NumberFrequency {
  value: string;
  count: number;
  lastSeenDate: string;
}

export interface StatsSummary {
  totalEntries: number;
  distinctDates: number;
  provinces: string[];
}

export interface LotoFrequencyOptions {
  province?: string;
  lastDraws?: number;
}

export interface LotoFrequencyItem {
  /** Two-digit loto number from '00' to '99' */
  loto: string;
  /** Total appearances across all counted draws */
  count: number;
  /** Most recent draw date (YYYY-MM-DD) this loto appeared, or null */
  lastSeenDate: string | null;
}

export interface LotoFrequencyResult {
  province: string | null;
  drawsCounted: number;
  totalOccurrences: number;
  fromDate: string | null;
  toDate: string | null;
  /** All 100 loto numbers ('00'..'99') sorted ascending by loto */
  items: LotoFrequencyItem[];
  /** Lookup map from loto ('00'..'99') to occurrence count */
  counts: Record<string, number>;
}

export interface LotoGanItem {
  /** Two-digit loto number from '00' to '99' */
  loto: string;
  /** Consecutive draws since last appearance (0 = appeared in latest draw) */
  drawsSinceLast: number;
  /** Longest historical streak of consecutive draws without appearing */
  longestGap: number;
  /** Most recent draw date (YYYY-MM-DD) this loto appeared, or null */
  lastSeenDate: string | null;
  /** Number of distinct draws in which this loto appeared at least once */
  drawsAppeared: number;
}

export interface LotoGanResult {
  province: string;
  drawsCounted: number;
  fromDate: string | null;
  toDate: string | null;
  /** All 100 loto numbers ('00'..'99') sorted ascending by loto */
  items: LotoGanItem[];
  /** Lookup map from loto ('00'..'99') to gan metrics */
  byLoto: Record<string, LotoGanItem>;
}

export type StatsWeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type StatsWeekdayName = 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
export type StatsWeekdayFilter = StatsWeekdayIndex | StatsWeekdayName;

export interface SpecialPrizeOptions {
  province?: string;
  weekday?: StatsWeekdayFilter;
  lastDraws?: number;
}

export interface SpecialPrizeDraw {
  date: string;
  province: string;
  number: string;
  loto: string;
  head: number;
  tail: number;
  sum: number;
}

export interface SpecialPrizeResult {
  province: string | null;
  weekday: StatsWeekdayName | null;
  drawsCounted: number;
  fromDate: string | null;
  toDate: string | null;
  /** Counts for tens digit '0'..'9' */
  head: Record<string, number>;
  /** Counts for units digit '0'..'9' */
  tail: Record<string, number>;
  /** Counts for (head + tail) mod 10, '0'..'9' */
  sum: Record<string, number>;
  /** Counts for last two digits '00'..'99' */
  twoDigit: Record<string, number>;
  /** Up to 10 most recent DB draws, newest first */
  latest: SpecialPrizeDraw[];
}
