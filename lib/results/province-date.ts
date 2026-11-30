// lib/results/province-date.ts — Cached single province-date rows loader (never calls getAll)
import {
  getDrawRepository,
  type DrawEntry,
  type DrawRepository,
} from '@/lib/db';

/**
 * Loads stored rows for a single province on a single ISO date using the
 * cached per-province repository slice (never calls getAll).
 */
export async function loadProvinceDateRows(
  province: string,
  isoDate: string,
  repository: DrawRepository = getDrawRepository(),
): Promise<DrawEntry[]> {
  return repository.query({
    province,
    fromDate: isoDate,
    toDate: isoDate,
  });
}
