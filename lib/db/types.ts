export type PrizeCode =
  | 'DB'
  | 'G1'
  | 'G2'
  | 'G3'
  | 'G4'
  | 'G5'
  | 'G6'
  | 'G7'
  | 'G8';

export interface DrawEntry {
  /** ISO calendar date: YYYY-MM-DD */
  date: string;
  province: string;
  prize: PrizeCode;
  /** 1-based ordinal position within the prize tier */
  position: number;
  number: string;
}

export interface DrawQuery {
  province?: string;
  fromDate?: string;
  toDate?: string;
  prize?: PrizeCode;
}

export interface UpsertResult {
  inserted: number;
  updated: number;
  total: number;
}

export type LatestDateByProvince = Record<string, string>;

/**
 * Builds the canonical composite unique key for a draw entry:
 * date + province + prize + position
 */
export function buildDrawKey(
  entry: Pick<DrawEntry, 'date' | 'province' | 'prize' | 'position'>,
): string {
  return `${entry.date}|${entry.province}|${entry.prize}|${entry.position}`;
}
