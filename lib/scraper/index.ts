export {
  runBackfill,
  type BackfillOptions,
  type BackfillResult,
  type FailedDateEntry,
} from './backfill';
export {
  runDailySync,
  type DailySyncOptions,
  type DailySyncResult,
} from './daily-sync';
export {
  getHcmClockSnapshot,
  resolveClockDate,
  shiftIsoDate,
  type HcmClockSnapshot,
} from './hcm-clock';
export {
  getBackwardsIsoDates,
  getExpectedProvinceCount,
  getLatestCompletedDrawDateUtc,
  getNewerIsoDates,
  getTodayIsoDateUtc,
} from './date-range';
export {
  StubDrawSourceFetcher,
  XosoDaiPhatFetcher,
  type XosoDaiPhatFetcherOptions,
} from './fetcher';
export {
  formatXosoDaiPhatUrl,
  normalizeProvinceKey,
  normalizeProvinceName,
  parsePrizeCode,
} from './normalize';
export {
  extractDisplayedDrawDate,
  extractLatestDrawDates,
  parseXsmnHtml,
  parseXsmnPage,
  type ParsedXsmnPage,
} from './parser';
export {
  compareLineup,
  getAllScheduledProvinces,
  getMissingLineupProvinces,
  getWeekdayIndex,
  getWeekdayLineup,
  getWeekdayName,
  isDateLineupStored,
  isProvinceScheduledOnDate,
  XSMN_WEEKDAY_LINEUP,
  type LineupComparison,
  type WeekdayIndex,
} from './schedule';
export { syncNewDraws } from './sync';
export type {
  DrawSourceFetcher,
  ProvinceSyncPlan,
  SyncOptions,
  SyncSummary,
} from './types';
