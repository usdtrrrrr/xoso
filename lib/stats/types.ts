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
