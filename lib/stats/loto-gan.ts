import type { DrawEntry } from '@/lib/db';
import { ALL_LOTO_NUMBERS, extractLoto, groupDraws } from './loto-helpers';
import type { LotoGanItem, LotoGanResult } from './types';

/**
 * Computes for each loto number (00–99) within a province:
 * - drawsSinceLast: consecutive draws elapsed since its latest appearance
 *   (0 if it appeared in the latest draw; drawsCounted if never seen)
 * - longestGap: longest historical streak of consecutive draws without appearing
 *
 * Pure function with no I/O.
 */
export function lotoGan(
  entries: readonly DrawEntry[],
  province: string,
): LotoGanResult {
  const normalizedProvince = province.trim();
  const draws = groupDraws(entries, normalizedProvince);

  const currentStreak: Record<string, number> = {};
  const longestGap: Record<string, number> = {};
  const lastSeenDate: Record<string, string | null> = {};
  const drawsAppeared: Record<string, number> = {};

  for (const loto of ALL_LOTO_NUMBERS) {
    currentStreak[loto] = 0;
    longestGap[loto] = 0;
    lastSeenDate[loto] = null;
    drawsAppeared[loto] = 0;
  }

  for (const draw of draws) {
    const appearedInDraw = new Set<string>();
    for (const entry of draw.entries) {
      const loto = extractLoto(entry.number);
      if (loto !== null) {
        appearedInDraw.add(loto);
      }
    }

    for (const loto of ALL_LOTO_NUMBERS) {
      if (appearedInDraw.has(loto)) {
        currentStreak[loto] = 0;
        lastSeenDate[loto] = draw.date;
        drawsAppeared[loto] += 1;
      } else {
        currentStreak[loto] += 1;
        if (currentStreak[loto] > longestGap[loto]) {
          longestGap[loto] = currentStreak[loto];
        }
      }
    }
  }

  const byLoto: Record<string, LotoGanItem> = {};
  const items: LotoGanItem[] = ALL_LOTO_NUMBERS.map((loto) => {
    const item: LotoGanItem = {
      loto,
      drawsSinceLast: currentStreak[loto],
      longestGap: longestGap[loto],
      lastSeenDate: lastSeenDate[loto],
      drawsAppeared: drawsAppeared[loto],
    };
    byLoto[loto] = item;
    return item;
  });

  const fromDate = draws.length > 0 ? draws[0].date : null;
  const toDate = draws.length > 0 ? draws[draws.length - 1].date : null;

  return {
    province: normalizedProvince,
    drawsCounted: draws.length,
    fromDate,
    toDate,
    items,
    byLoto,
  };
}
