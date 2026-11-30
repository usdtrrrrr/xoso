import type { DrawEntry, UpsertResult } from '@/lib/db';

export interface ProvinceSyncPlan {
  province: string;
  latestStoredDate: string | null;
  datesToFetch: string[];
}

export interface DrawSourceFetcher {
  /**
   * Fetches draw entries for a single province on a single ISO date (YYYY-MM-DD).
   */
  fetchByProvinceAndDate(province: string, date: string): Promise<DrawEntry[]>;

  /**
   * Fetches draw entries for all provinces drawn on a single ISO date (YYYY-MM-DD).
   */
  fetchByDate?(date: string): Promise<DrawEntry[]>;
}

export interface SyncOptions {
  /** Provinces to evaluate in addition to those already stored */
  provinces?: string[];
  /** Upper inclusive ISO date boundary (YYYY-MM-DD), defaults to today UTC */
  upToDate?: string;
  /** Fallback start date when a province has no stored draws yet */
  initialStartDate?: string;
}

export interface SyncSummary {
  plans: ProvinceSyncPlan[];
  fetchedCount: number;
  upsert: UpsertResult;
}
