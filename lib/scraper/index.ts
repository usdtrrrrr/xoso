export {
  runBackfill,
  type BackfillOptions,
  type BackfillResult,
  type FailedDateEntry,
} from './backfill';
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
  extractLatestDrawDates,
  formatXosoDaiPhatUrl,
  normalizeProvinceKey,
  normalizeProvinceName,
  parsePrizeCode,
  parseXsmnHtml,
} from './parser';
export { syncNewDraws } from './sync';
export type {
  DrawSourceFetcher,
  ProvinceSyncPlan,
  SyncOptions,
  SyncSummary,
} from './types';
