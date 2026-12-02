import { InvalidTicketError, type TicketInputParseResult } from './types';

const SEPARATOR_PATTERN = /[\s\-\u2010-\u2015]+/g;
const NON_DIGIT_PATTERN = /[^\d]/;

/**
 * Strips spaces and dashes from a raw ticket string and validates that the
 * remaining value is 2 to 6 ASCII digits representing the ending digits of a ticket.
 */
export function parseTicketInput(rawInput: string): TicketInputParseResult {
  if (typeof rawInput !== 'string') {
    return {
      ok: false,
      raw: String(rawInput),
      digits: '',
      issue: 'non_digit',
      reason: 'Ticket input must be a string.',
    };
  }

  if (rawInput.trim() === '') {
    return {
      ok: false,
      raw: rawInput,
      digits: '',
      issue: 'empty',
      reason: 'Empty ticket input.',
    };
  }

  const stripped = rawInput.replace(SEPARATOR_PATTERN, '');
  if (stripped.length === 0) {
    return {
      ok: false,
      raw: rawInput,
      digits: '',
      issue: 'too_short',
      reason: 'Expected 2 to 6 digits after stripping spaces and dashes; got 0.',
    };
  }

  if (NON_DIGIT_PATTERN.test(stripped)) {
    return {
      ok: false,
      raw: rawInput,
      digits: stripped,
      issue: 'non_digit',
      reason: `Ticket "${rawInput}" contains non-digit characters.`,
    };
  }

  if (stripped.length < 2) {
    return {
      ok: false,
      raw: rawInput,
      digits: stripped,
      issue: 'too_short',
      reason: `Ticket "${rawInput}" has only ${stripped.length} digit. Expected 2 to 6 digits.`,
    };
  }

  if (stripped.length > 6) {
    return {
      ok: false,
      raw: rawInput,
      digits: stripped,
      issue: 'too_long',
      reason: `Ticket "${rawInput}" has ${stripped.length} digits. Expected at most 6 digits.`,
    };
  }

  return {
    ok: true,
    raw: rawInput,
    digits: stripped,
    digitLength: stripped.length,
  };
}

/**
 * Normalizes a forgiving ticket input (stripping spaces/dashes) or throws
 * InvalidTicketError when the input does not resolve to 2..6 ASCII digits.
 */
export function normalizeTicketInput(rawInput: string): string {
  const parsed = parseTicketInput(rawInput);
  if (!parsed.ok) {
    throw new InvalidTicketError(parsed.reason, parsed.issue);
  }
  return parsed.digits;
}
