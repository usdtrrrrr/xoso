import type { DrawEntry, DrawRepository } from '@/lib/db';
import {
  getBackwardsIsoDates,
  getExpectedProvinceCount,
  getLatestCompletedDrawDateUtc,
} from './date-range';
import type { XosoDaiPhatFetcher } from './fetcher';
import { normalizeProvinceKey } from './parser';

const ROWS_PER_PROVINCE = 18;
const DEFAULT_DAYS = 730;
const DEFAULT_BATCH_SIZE = 500;

export interface FailedDateEntry {
  date: string;
  error: string;
}

export interface BackfillOptions {
  days?: number;
  dryRun?: boolean;
  startDate?: string;
  maxFetchDates?: number;
  batchSize?: number;
  onLog?: (message: string) => void;
}

export interface BackfillResult {
  startDate: string;
  endDate: string;
  days: number;
  dryRun: boolean;
  totalDates: number;
  skippedDates: number;
  fetchedDates: number;
  remainingDates: number;
  fetchedRows: number;
  inserted: number;
  updated: number;
  failedDates: FailedDateEntry[];
}

type ExistingIndex = Map<string, Map<string, number>>;

function buildExistingIndex(entries: DrawEntry[]): ExistingIndex {
  const index: ExistingIndex = new Map();
  for (const entry of entries) {
    if (entry.province.toUpperCase() === 'TEST') continue;
    const provinceKey = normalizeProvinceKey(entry.province);
    const byProvince = index.get(entry.date) ?? new Map<string, number>();
    byProvince.set(provinceKey, (byProvince.get(provinceKey) ?? 0) + 1);
    index.set(entry.date, byProvince);
  }
  return index;
}

function countCompleteProvinces(index: ExistingIndex, date: string): number {
  const byProvince = index.get(date);
  if (!byProvince) return 0;
  let complete = 0;
  for (const count of byProvince.values()) {
    if (count >= ROWS_PER_PROVINCE) complete += 1;
  }
  return complete;
}

function isProvinceStored(
  index: ExistingIndex,
  date: string,
  province: string,
): boolean {
  return (index.get(date)?.get(normalizeProvinceKey(province)) ?? 0) >= ROWS_PER_PROVINCE;
}

export async function runBackfill(
  repository: DrawRepository,
  fetcher: Pick<XosoDaiPhatFetcher, 'fetchByDate'>,
  options: BackfillOptions = {},
): Promise<BackfillResult> {
  const days = options.days ?? DEFAULT_DAYS;
  const dryRun = options.dryRun ?? false;
  const batchSize = options.batchSize ?? DEFAULT_BATCH_SIZE;
  const startDate = options.startDate ?? getLatestCompletedDrawDateUtc();
  const log = options.onLog ?? (() => {});
  const dates = getBackwardsIsoDates(startDate, days);
  const endDate = dates[dates.length - 1] ?? startDate;

  log(`[backfill] Loading existing date+province pairs (${endDate}..${startDate})...`);
  const existingRows = await repository.query({ fromDate: endDate, toDate: startDate });
  const existingIndex = buildExistingIndex(existingRows);
  log(
    `[backfill] Loaded ${existingRows.length} existing row(s) across ${existingIndex.size} date(s).`,
  );

  let skippedDates = 0;
  let fetchedDates = 0;
  let remainingDates = 0;
  let fetchedRows = 0;
  let inserted = 0;
  let updated = 0;
  const failedDates: FailedDateEntry[] = [];
  let buffer: DrawEntry[] = [];

  const flushBatch = async (force: boolean): Promise<void> => {
    while (buffer.length >= batchSize || (force && buffer.length > 0)) {
      const chunk = buffer.slice(0, batchSize);
      buffer = buffer.slice(batchSize);
      if (dryRun) {
        log(`[backfill] DRY-RUN would upsert batch of ${chunk.length} row(s).`);
        continue;
      }
      const res = await repository.upsertMany(chunk);
      inserted += res.inserted;
      updated += res.updated;
      log(
        `[backfill] UPSERT batch=${chunk.length} -> inserted=${res.inserted}, updated=${res.updated}`,
      );
    }
  };

  for (let i = 0; i < dates.length; i += 1) {
    const date = dates[i];
    const progress = `[${i + 1}/${dates.length}]`;
    const expected = getExpectedProvinceCount(date);
    const stored = countCompleteProvinces(existingIndex, date);

    if (stored >= expected) {
      skippedDates += 1;
      log(`${progress} ${date} SKIP (stored ${stored}/${expected} provinces)`);
      continue;
    }

    if (typeof options.maxFetchDates === 'number' && fetchedDates >= options.maxFetchDates) {
      remainingDates += 1;
      continue;
    }

    try {
      const rows = await fetcher.fetchByDate(date);
      fetchedDates += 1;
      if (rows.length === 0) {
        failedDates.push({ date, error: 'No draw rows parsed' });
        log(`${progress} ${date} FAIL (No draw rows parsed)`);
        continue;
      }

      const missingRows = rows.filter(
        (row) => !isProvinceStored(existingIndex, date, row.province),
      );
      const provinces = new Set(missingRows.map((row) => row.province)).size;
      fetchedRows += missingRows.length;
      buffer.push(...missingRows);
      log(
        `${progress} ${date} FETCHED rows=${missingRows.length} provinces=${provinces} (buffered=${buffer.length})`,
      );
      await flushBatch(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failedDates.push({ date, error: message });
      log(`${progress} ${date} FAIL (${message})`);
    }
  }

  await flushBatch(true);

  return {
    startDate,
    endDate,
    days,
    dryRun,
    totalDates: dates.length,
    skippedDates,
    fetchedDates,
    remainingDates,
    fetchedRows,
    inserted,
    updated,
    failedDates,
  };
}
