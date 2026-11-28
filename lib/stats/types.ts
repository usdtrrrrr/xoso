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
