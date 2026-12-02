import { buildDrawKey, type DrawEntry, type PrizeCode } from '@/lib/db';
import { normalizeTicketInput } from './parse-ticket';
import type {
  TicketCheckResult,
  TicketMatch,
  UncheckedPrize,
} from './types';

export const PRIZE_DIGIT_LENGTH: Readonly<Record<PrizeCode, number>> = {
  DB: 6,
  G1: 5,
  G2: 5,
  G3: 5,
  G4: 5,
  G5: 4,
  G6: 4,
  G7: 3,
  G8: 2,
};

export const PRIZE_TIERS_ASC: readonly PrizeCode[] = [
  'G8',
  'G7',
  'G6',
  'G5',
  'G4',
  'G3',
  'G2',
  'G1',
  'DB',
];

const PRIZE_SORT_ORDER: Readonly<Record<PrizeCode, number>> = {
  DB: 0,
  G1: 1,
  G2: 2,
  G3: 3,
  G4: 4,
  G5: 5,
  G6: 6,
  G7: 7,
  G8: 8,
};

/**
 * Checks 2 to 6 trailing digits of an XSMN ticket against a single draw's rows.
 * Only prize tiers whose digit length is <= the normalized input length are
 * compared; higher-digit tiers are returned in `uncheckedPrizes`.
 * Consolation prizes are omitted because the source site's XSMN prize-structure
 * section (xosodaiphat.com/xsmn-xo-so-mien-nam.html) lists only the 9 main tiers.
 * Pure function with no I/O and no prize amounts.
 */
export function checkTicket(
  ticketInput: string,
  drawRows: readonly DrawEntry[],
): TicketCheckResult {
  const digits = normalizeTicketInput(ticketInput);
  const digitsProvided = digits.length;

  const checkedPrizes: PrizeCode[] = [];
  const uncheckedPrizes: UncheckedPrize[] = [];
  for (const prize of PRIZE_TIERS_ASC) {
    const requiredDigits = PRIZE_DIGIT_LENGTH[prize];
    if (requiredDigits <= digitsProvided) {
      checkedPrizes.push(prize);
    } else {
      uncheckedPrizes.push({ prize, requiredDigits });
    }
  }

  const deduped = new Map<string, DrawEntry>();
  for (const row of drawRows) {
    deduped.set(buildDrawKey(row), row);
  }

  const orderedRows = Array.from(deduped.values()).sort(
    (a, b) =>
      PRIZE_SORT_ORDER[a.prize] - PRIZE_SORT_ORDER[b.prize] ||
      a.position - b.position,
  );

  let rowsChecked = 0;
  const matches: TicketMatch[] = [];
  for (const row of orderedRows) {
    const digitsRequired = PRIZE_DIGIT_LENGTH[row.prize];
    if (digitsRequired > digitsProvided) {
      continue;
    }

    const winningNumber = row.number.trim();
    if (
      !/^\d+$/.test(winningNumber) ||
      winningNumber.length !== digitsRequired
    ) {
      continue;
    }

    rowsChecked += 1;
    const ticketSuffix = digits.slice(-digitsRequired);
    if (ticketSuffix === winningNumber) {
      matches.push({
        prize: row.prize,
        position: row.position,
        winningNumber,
        matchedDigits: ticketSuffix,
        digitsCompared: digitsRequired,
      });
    }
  }

  const firstRow = orderedRows[0];
  return {
    ticket: digits,
    digitsProvided,
    date: firstRow ? firstRow.date : null,
    province: firstRow ? firstRow.province.trim() : null,
    rowsChecked,
    checkedPrizes,
    uncheckedPrizes,
    isWinner: matches.length > 0,
    matches,
  };
}
