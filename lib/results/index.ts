// lib/results/index.ts — Barrel exports for results loading and today's draw status
export {
  loadLineupResultsForDate,
  loadTodayHomeResults,
  loadWeekdayPageResults,
} from './loader';
export { loadProvinceDateRows } from './province-date';
export { getTodayStatus } from './status';
export type {
  LineupDateResults,
  TodayDrawStatus,
  TodayHomeResults,
  TodayStatusInfo,
  WeekdayResultsBundle,
} from './types';
