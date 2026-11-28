import type { DrawEntry } from '@/lib/db';
import type { DrawSourceFetcher } from './types';

/**
 * Structural placeholder fetcher. Concrete external source adapters will
 * implement DrawSourceFetcher in future feature iterations.
 */
export class StubDrawSourceFetcher implements DrawSourceFetcher {
  async fetchByProvinceAndDate(
    _province: string,
    _date: string,
  ): Promise<DrawEntry[]> {
    void _province;
    void _date;
    return [];
  }
}
