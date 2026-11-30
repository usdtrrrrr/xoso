import { buildDrawKey, type DrawEntry } from '@/lib/db';

export const NUMBERS_PER_DRAW = 18;

export const ALL_LOTO_NUMBERS: readonly string[] = Array.from(
  { length: 100 },
  (_, index) => String(index).padStart(2, '0'),
);

export interface GroupedDraw {
  date: string;
  province: string;
  entries: DrawEntry[];
}

/**
 * Extracts the two-digit loto value (last two digits) from a lottery prize number.
 * Returns null if fewer than two digits are present.
 */
export function extractLoto(rawNumber: string): string | null {
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 2) {
    return null;
  }
  return digits.slice(-2);
}

/**
 * Groups DrawEntry rows into chronologically ordered (date, province) draws,
 * optionally filtering by province and deduplicating by composite draw key.
 */
export function groupDraws(
  entries: readonly DrawEntry[],
  province?: string,
): GroupedDraw[] {
  const targetProvince = province?.trim() || null;
  const drawMap = new Map<
    string,
    { date: string; province: string; byKey: Map<string, DrawEntry> }
  >();

  for (const entry of entries) {
    const entryProvince = entry.province.trim();
    if (targetProvince && entryProvince !== targetProvince) {
      continue;
    }

    const drawId = `${entry.date}|${entryProvince}`;
    let group = drawMap.get(drawId);
    if (!group) {
      group = {
        date: entry.date,
        province: entryProvince,
        byKey: new Map<string, DrawEntry>(),
      };
      drawMap.set(drawId, group);
    }

    group.byKey.set(buildDrawKey(entry), entry);
  }

  return Array.from(drawMap.values())
    .sort((a, b) =>
      a.date !== b.date
        ? a.date.localeCompare(b.date)
        : a.province.localeCompare(b.province),
    )
    .map((group) => ({
      date: group.date,
      province: group.province,
      entries: Array.from(group.byKey.values()),
    }));
}
