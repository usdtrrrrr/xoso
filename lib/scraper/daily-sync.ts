import type { DrawRepository } from '@/lib/db';
import {
  runBackfill,
  type BackfillResult,
  type FailedDateEntry,
} from './backfill';
import { XosoDaiPhatFetcher } from './fetcher';
import { getHcmClockSnapshot, shiftIsoDate } from './hcm-clock';

const DEFAULT_LOOKBACK_DAYS = 7;
const DEFAULT_BATCH_SIZE = 500;
const DEFAULT_RETRY_INTERVAL_MS = 5 * 60 * 1000;
const DEFAULT_MAX_RETRY_DURATION_MS = 40 * 60 * 1000;

export interface DailySyncOptions {
  now?: Date;
  days?: number;
  batchSize?: number;
  retryIntervalMs?: number;
  maxRetryDurationMs?: number;
  createFetcher?: () => Pick<XosoDaiPhatFetcher, 'fetchByDate'> &
    Partial<Pick<XosoDaiPhatFetcher, 'getRejectionReason'>>;
  sleepFn?: (ms: number) => Promise<void>;
  onLog?: (message: string) => void;
}

export interface DailySyncResult {
  clockHcm: string;
  todayHcm: string;
  afterCutoff: boolean;
  todayDeferred: boolean;
  window: string;
  attempts: number;
  skippedDates: number;
  fetchedDates: number;
  inserted: number;
  updated: number;
  complete: boolean;
  incompleteDates: FailedDateEntry[];
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Runs the Asia/Ho_Chi_Minh schedule-aware daily sync over the last 7 days:
 * - Never fetches future dates.
 * - Before 16:40 ICT: defers today and checks the last 7 completed past days.
 * - At/after 16:40 ICT: syncs today + prior 6 days, retrying every 5 minutes
 *   for up to 40 minutes until all lineup provinces are stored.
 */
export async function runDailySync(
  repository: DrawRepository,
  options: DailySyncOptions = {},
): Promise<DailySyncResult> {
  const days = options.days ?? DEFAULT_LOOKBACK_DAYS;
  const batchSize = options.batchSize ?? DEFAULT_BATCH_SIZE;
  const retryIntervalMs = options.retryIntervalMs ?? DEFAULT_RETRY_INTERVAL_MS;
  const maxRetryDurationMs =
    options.maxRetryDurationMs ?? DEFAULT_MAX_RETRY_DURATION_MS;
  const sleepFn = options.sleepFn ?? defaultSleep;
  const log = options.onLog ?? (() => {});
  const createFetcher =
    options.createFetcher ?? (() => new XosoDaiPhatFetcher({ onLog: log }));

  const clock = getHcmClockSnapshot(options.now ?? new Date());
  const todayDeferred = !clock.afterCutoff;
  const startDate = todayDeferred
    ? shiftIsoDate(clock.isoDate, -1)
    : clock.isoDate;

  if (todayDeferred) {
    log(
      `[daily-sync] Asia/Ho_Chi_Minh=${clock.formatted} (< 16:40 cutoff): deferring today (${clock.isoDate}); checking last ${days} completed day(s) ending ${startDate}.`,
    );
  } else {
    log(
      `[daily-sync] Asia/Ho_Chi_Minh=${clock.formatted} (>= 16:40 cutoff): syncing last ${days} day(s) ending ${startDate}.`,
    );
  }

  const maxAttempts = todayDeferred
    ? 1
    : 1 +
      (retryIntervalMs > 0
        ? Math.floor(maxRetryDurationMs / retryIntervalMs)
        : 0);

  let attempts = 0;
  let totalFetchedDates = 0;
  let totalInserted = 0;
  let totalUpdated = 0;
  let lastResult: BackfillResult | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    attempts = attempt;
    if (attempt > 1) {
      log(
        `[daily-sync] Retry attempt ${attempt}/${maxAttempts} for ${startDate}...`,
      );
    }

    const res = await runBackfill(repository, createFetcher(), {
      startDate,
      days,
      batchSize,
      onLog: log,
    });

    lastResult = res;
    totalFetchedDates += res.fetchedDates;
    totalInserted += res.inserted;
    totalUpdated += res.updated;

    if (res.failedDates.length === 0) {
      break;
    }

    if (attempt < maxAttempts) {
      const waitMinutes = (retryIntervalMs / 60_000)
        .toFixed(1)
        .replace(/\.0$/, '');
      log(
        `[daily-sync] Attempt ${attempt}/${maxAttempts} incomplete (${res.failedDates.map((item) => item.date).join(', ')}); waiting ${waitMinutes}m before retry...`,
      );
      await sleepFn(retryIntervalMs);
    }
  }

  const incompleteDates = lastResult?.failedDates ?? [];
  const window = lastResult
    ? `${lastResult.endDate}..${lastResult.startDate}`
    : `${startDate}..${startDate}`;

  return {
    clockHcm: clock.formatted,
    todayHcm: clock.isoDate,
    afterCutoff: clock.afterCutoff,
    todayDeferred,
    window,
    attempts,
    skippedDates: lastResult?.skippedDates ?? 0,
    fetchedDates: totalFetchedDates,
    inserted: totalInserted,
    updated: totalUpdated,
    complete: incompleteDates.length === 0,
    incompleteDates,
  };
}
