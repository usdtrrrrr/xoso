import type { PrizeCode } from '@/lib/db';

export interface TicketMatch {
  prize: PrizeCode;
  position: number;
  winningNumber: string;
  /** Trailing digits of the 6-digit ticket that matched this prize */
  matchedDigits: string;
  /** Number of trailing digits compared (2..6) */
  digitsCompared: number;
}

export interface TicketCheckResult {
  ticket: string;
  date: string | null;
  province: string | null;
  rowsChecked: number;
  isWinner: boolean;
  matches: TicketMatch[];
}

export class InvalidTicketError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidTicketError';
  }
}
