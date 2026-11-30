import {
  getRawDrawRepository,
  type DrawEntry,
  type DrawRepository,
} from '@/lib/db';
import { getNewerIsoDates, getTodayIsoDateUtc } from './date-range';
import { StubDrawSourceFetcher } from './fetcher';
import type {
  DrawSourceFetcher,
  ProvinceSyncPlan,
  SyncOptions,
  SyncSummary,
} from './types';

/**
 * Incrementally syncs draws:
 * 1. Reads the latest stored date per province via the active DrawRepository.
 * 2. Plans only dates strictly newer than each province's latest stored date.
 * 3. Fetches only those newer dates (never re-fetching stored data).
 * 4. Upserts newly fetched entries back into DrawRepository.
 */
export async function syncNewDraws(
  repository: DrawRepository = getRawDrawRepository(),
  fetcher: DrawSourceFetcher = new StubDrawSourceFetcher(),
  options: SyncOptions = {},
): Promise<SyncSummary> {
  const upToDate = options.upToDate ?? getTodayIsoDateUtc();
  const latestByProvince = await repository.getLatestDatesByProvince();

  const provinceSet = new Set<string>([
    ...Object.keys(latestByProvince),
    ...(options.provinces ?? []),
  ]);

  const plans: ProvinceSyncPlan[] = Array.from(provinceSet)
    .sort()
    .map((province) => {
      const latestStoredDate = latestByProvince[province] ?? null;
      const datesToFetch = getNewerIsoDates(
        latestStoredDate,
        upToDate,
        options.initialStartDate,
      );
      return { province, latestStoredDate, datesToFetch };
    });

  const collected: DrawEntry[] = [];

  for (const plan of plans) {
    for (const date of plan.datesToFetch) {
      const fetched = await fetcher.fetchByProvinceAndDate(plan.province, date);
      for (const entry of fetched) {
        if (!plan.latestStoredDate || entry.date > plan.latestStoredDate) {
          collected.push(entry);
        }
      }
    }
  }

  const upsert =
    collected.length > 0
      ? await repository.upsertMany(collected)
      : { inserted: 0, updated: 0, total: 0 };

  return {
    plans,
    fetchedCount: collected.length,
    upsert,
  };
}
