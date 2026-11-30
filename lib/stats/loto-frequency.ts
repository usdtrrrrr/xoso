import type { DrawEntry } from '@/lib/db';
import { ALL_LOTO_NUMBERS, extractLoto, groupDraws } from './loto-helpers';
import type {
  LotoFrequencyItem,
  LotoFrequencyOptions,
  LotoFrequencyResult,
} from './types';

/**
 * Computes loto (last-two-digits) occurrence counts for 00–99 across draws.
 * Pure function with no I/O.
 */
export function lotoFrequency(
  entries: readonly DrawEntry[],
  options: LotoFrequencyOptions = {},
): LotoFrequencyResult {
  const normalizedProvince = options.province?.trim() || null;
  const allDraws = groupDraws(entries, normalizedProvince ?? undefined);

  let selectedDraws = allDraws;
  if (options.lastDraws !== undefined) {
    const limit = Math.floor(options.lastDraws);
    selectedDraws = limit <= 0 ? [] : allDraws.slice(-limit);
  }

  const counts: Record<string, number> = {};
  const lastSeen: Record<string, string | null> = {};
  for (const loto of ALL_LOTO_NUMBERS) {
    counts[loto] = 0;
    lastSeen[loto] = null;
  }

  let totalOccurrences = 0;
  for (const draw of selectedDraws) {
    for (const entry of draw.entries) {
      const loto = extractLoto(entry.number);
      if (loto === null) {
        continue;
      }
      counts[loto] += 1;
      lastSeen[loto] = draw.date;
      totalOccurrences += 1;
    }
  }

  const items: LotoFrequencyItem[] = ALL_LOTO_NUMBERS.map((loto) => ({
    loto,
    count: counts[loto],
    lastSeenDate: lastSeen[loto],
  }));

  const fromDate = selectedDraws.length > 0 ? selectedDraws[0].date : null;
  const toDate =
    selectedDraws.length > 0
      ? selectedDraws[selectedDraws.length - 1].date
      : null;

  return {
    province: normalizedProvince,
    drawsCounted: selectedDraws.length,
    totalOccurrences,
    fromDate,
    toDate,
    items,
    counts,
  };
}
