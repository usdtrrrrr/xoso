import type { PrizeCode } from '@/lib/db';

export interface TicketMatch {
  prize: PrizeCode;
  position: number;
  winningNumber: string;
  /** Trailing digits of the ticket input that matched this prize */
  matchedDigits: string;
  /** Number of trailing digits compared (2..6) */
  digitsCompared: number;
}

export interface UncheckedPrize {
  prize: PrizeCode;
  /** Minimum trailing digits required to check this prize tier */
  requiredDigits: number;
}

export type TicketInputIssue =
  | 'empty'
  | 'too_short'
  | 'too_long'
  | 'non_digit';

export type TicketInputParseResult =
  | {
      ok: true;
      raw: string;
      digits: string;
      digitLength: number;
    }
  | {
      ok: false;
      raw: string;
      digits: string;
      issue: TicketInputIssue;
      reason: string;
    };

export interface TicketCheckResult {
  /** Normalized 2..6 trailing digits (spaces and dashes stripped) */
  ticket: string;
  /** Number of trailing digits provided (2..6) */
  digitsProvided: number;
  date: string | null;
  province: string | null;
  /** Number of draw rows actually compared */
  rowsChecked: number;
  /** Prize tiers eligible and compared for this input length */
  checkedPrizes: PrizeCode[];
  /** Prize tiers that could not be checked due to fewer than required digits */
  uncheckedPrizes: UncheckedPrize[];
  isWinner: boolean;
  matches: TicketMatch[];
}

export class InvalidTicketError extends Error {
  readonly issue: TicketInputIssue;

  constructor(message: string, issue: TicketInputIssue = 'non_digit') {
    super(message);
    this.name = 'InvalidTicketError';
    this.issue = issue;
  }
}
