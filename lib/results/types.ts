// lib/results/types.ts — Shared domain types for today's status and weekday results loading
import type { DrawEntry } from '@/lib/db';
import type { WeekdayGroup } from '@/lib/provinces';
import type { WeekdayIndex } from '@/lib/scraper/schedule';

export type TodayDrawStatus = 'complete' | 'pending' | 'not-yet';

export interface TodayStatusInfo {
  status: TodayDrawStatus;
  todayDate: string;
  weekday: WeekdayIndex;
  clockHcm: string;
  expectedProvinces: readonly string[];
  storedProvinces: string[];
  missingProvinces: string[];
}

export interface LineupDateResults {
  date: string;
  group: WeekdayGroup;
  rows: DrawEntry[];
  entriesByProvince: Map<string, DrawEntry[]>;
}

export interface WeekdayResultsBundle {
  group: WeekdayGroup;
  availableDates: string[];
  latestDate: string | null;
  selectedDate: string | null;
  prevDate: string | null;
  nextDate: string | null;
  entriesByProvince: Map<string, DrawEntry[]>;
}

export interface TodayHomeResults {
  todayDate: string;
  todayGroup: WeekdayGroup;
  todayRows: DrawEntry[];
  todayEntriesByProvince: Map<string, DrawEntry[]>;
  statusInfo: TodayStatusInfo;
  fallbackDraw: LineupDateResults | null;
}
