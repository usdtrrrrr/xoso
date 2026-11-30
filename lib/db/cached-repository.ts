import { unstable_cache } from 'next/cache';
import type { DrawRepository } from './repository';
import type {
  DrawEntry,
  DrawQuery,
  LatestDateByProvince,
  UpsertResult,
} from './types';

export const DRAWS_CACHE_TAG = 'draws';
export const DRAWS_CACHE_REVALIDATE_SECONDS = 3600;

const CONCURRENT_PROVINCE_FETCHES = 4;

function filterEntries(entries: DrawEntry[], filter: DrawQuery): DrawEntry[] {
  return entries.filter((entry) => {
    if (filter.fromDate && entry.date < filter.fromDate) return false;
    if (filter.toDate && entry.date > filter.toDate) return false;
    if (filter.prize && entry.prize !== filter.prize) return false;
    return true;
  });
}

/**
 * Caching decorator around DrawRepository backed by Next.js `unstable_cache`.
 * Caches `latest` and per-province reads separately (each well under Next.js's
 * 2 MB Data Cache item limit) under tag "draws" with 3600s revalidation, and
 * composes `getAll()` from those cached per-province slices.
 */
export class CachedDrawRepository implements DrawRepository {
  private readonly loadLatestCached: () => Promise<LatestDateByProvince>;
  private readonly loadProvinceCached: (
    province: string,
  ) => Promise<DrawEntry[]>;

  constructor(private readonly inner: DrawRepository) {
    this.loadLatestCached = unstable_cache(
      async () => this.inner.getLatestDatesByProvince(),
      ['draws-latest-v1'],
      {
        revalidate: DRAWS_CACHE_REVALIDATE_SECONDS,
        tags: [DRAWS_CACHE_TAG],
      },
    );

    this.loadProvinceCached = unstable_cache(
      async (province: string) => this.inner.query({ province }),
      ['draws-province-v1'],
      {
        revalidate: DRAWS_CACHE_REVALIDATE_SECONDS,
        tags: [DRAWS_CACHE_TAG],
      },
    );
  }

  async getLatestDatesByProvince(): Promise<LatestDateByProvince> {
    return this.loadLatestCached();
  }

  async getProvince(province: string): Promise<DrawEntry[]> {
    const trimmed = province.trim();
    if (!trimmed) return [];
    return this.loadProvinceCached(trimmed);
  }

  async getAll(): Promise<DrawEntry[]> {
    const latest = await this.getLatestDatesByProvince();
    const provinces = Object.keys(latest).sort((a, b) =>
      a.localeCompare(b, 'vi'),
    );

    if (provinces.length === 0) {
      return [];
    }

    const allEntries: DrawEntry[] = [];
    for (
      let offset = 0;
      offset < provinces.length;
      offset += CONCURRENT_PROVINCE_FETCHES
    ) {
      const batch = provinces.slice(
        offset,
        offset + CONCURRENT_PROVINCE_FETCHES,
      );
      const slices = await Promise.all(
        batch.map((province) => this.getProvince(province)),
      );
      for (const slice of slices) {
        allEntries.push(...slice);
      }
    }

    return allEntries;
  }

  async query(filter: DrawQuery): Promise<DrawEntry[]> {
    if (filter.province) {
      const rows = await this.getProvince(filter.province);
      if (!filter.fromDate && !filter.toDate && !filter.prize) {
        return rows;
      }
      return filterEntries(rows, filter);
    }

    const allRows = await this.getAll();
    if (!filter.fromDate && !filter.toDate && !filter.prize) {
      return allRows;
    }
    return filterEntries(allRows, filter);
  }

  async upsertMany(entries: DrawEntry[]): Promise<UpsertResult> {
    return this.inner.upsertMany(entries);
  }
}
