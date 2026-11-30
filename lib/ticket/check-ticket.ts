import { buildDrawKey, type DrawEntry, type PrizeCode } from '@/lib/db';
import {
  InvalidTicketError,
  type TicketCheckResult,
  type TicketMatch,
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

const TICKET_PATTERN = /^\d{6}$/;

/**
 * Validates that a ticket string is strictly 6 ASCII digits ('000000'..'999999').
 * Throws InvalidTicketError on malformed input.
 */
export function validateTicket6(ticket6: string): string {
  if (typeof ticket6 !== 'string' || !TICKET_PATTERN.test(ticket6)) {
    throw new InvalidTicketError(
      `Invalid 6-digit ticket "${String(ticket6)}". Expected exactly 6 digits (000000-999999).`,
    );
  }
  return ticket6;
}

/**
 * Checks a 6-digit XSMN ticket against a single draw's rows across all 9 main
 * prize tiers (G8 last 2 digits, G7 last 3, G6/G5 last 4, G4..G1 last 5, DB all 6).
 * Consolation prizes are omitted because the source site's XSMN prize-structure
 * section (xosodaiphat.com/xsmn-xo-so-mien-nam.html) lists only the 9 main tiers.
 * Pure function with no I/O and no prize amounts.
 */
export function checkTicket(
  ticket6: string,
  drawRows: readonly DrawEntry[],
): TicketCheckResult {
  const validTicket = validateTicket6(ticket6);

  const deduped = new Map<string, DrawEntry>();
  for (const row of drawRows) {
    deduped.set(buildDrawKey(row), row);
  }

  const orderedRows = Array.from(deduped.values()).sort(
    (a, b) =>
      PRIZE_SORT_ORDER[a.prize] - PRIZE_SORT_ORDER[b.prize] ||
      a.position - b.position,
  );

  const matches: TicketMatch[] = [];
  for (const row of orderedRows) {
    const digitsRequired = PRIZE_DIGIT_LENGTH[row.prize];
    const winningNumber = row.number.trim();
    if (
      !/^\d+$/.test(winningNumber) ||
      winningNumber.length !== digitsRequired
    ) {
      continue;
    }

    const ticketSuffix = validTicket.slice(-digitsRequired);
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
    ticket: validTicket,
    date: firstRow ? firstRow.date : null,
    province: firstRow ? firstRow.province.trim() : null,
    rowsChecked: orderedRows.length,
    isWinner: matches.length > 0,
    matches,
  };
}
