import assert from 'node:assert/strict';
import {
  SheetsRepository,
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  type PrizeCode,
} from '@/lib/db';
import {
  InvalidTicketError,
  PRIZE_DIGIT_LENGTH,
  checkTicket,
  parseTicketInput,
  type TicketInputIssue,
} from '@/lib/ticket';
import { buildTicketInputHint } from '@/app/do-ve-so/query-helpers';

const TARGET_PROVINCE = 'TP.HCM';
const TARGET_DATE = '2026-11-28';
const PRIZE_DISPLAY_ORDER: readonly PrizeCode[] = [
  'G8', 'G7', 'G6', 'G5', 'G4', 'G3', 'G2', 'G1', 'DB',
];

interface ValidCaseSpec {
  input: string;
  expectedDigits: string;
  expectedRowsChecked: number;
  expectedUnchecked: readonly PrizeCode[];
}

interface SoftHintCaseSpec {
  input: string;
  expectedIssue: TicketInputIssue;
}

const VALID_CASES: readonly ValidCaseSpec[] = [
  {
    input: '12342',
    expectedDigits: '12342',
    expectedRowsChecked: 17,
    expectedUnchecked: ['DB'],
  },
  {
    input: '16',
    expectedDigits: '16',
    expectedRowsChecked: 1,
    expectedUnchecked: ['G7', 'G6', 'G5', 'G4', 'G3', 'G2', 'G1', 'DB'],
  },
  {
    input: '252',
    expectedDigits: '252',
    expectedRowsChecked: 2,
    expectedUnchecked: ['G6', 'G5', 'G4', 'G3', 'G2', 'G1', 'DB'],
  },
  {
    input: '5512',
    expectedDigits: '5512',
    expectedRowsChecked: 6,
    expectedUnchecked: ['G4', 'G3', 'G2', 'G1', 'DB'],
  },
  {
    input: '12952',
    expectedDigits: '12952',
    expectedRowsChecked: 17,
    expectedUnchecked: ['DB'],
  },
  {
    input: '992 693',
    expectedDigits: '992693',
    expectedRowsChecked: 18,
    expectedUnchecked: [],
  },
  {
    input: '992-693',
    expectedDigits: '992693',
    expectedRowsChecked: 18,
    expectedUnchecked: [],
  },
];

const SOFT_HINT_CASES: readonly SoftHintCaseSpec[] = [
  { input: '6', expectedIssue: 'too_short' },
  { input: '99a', expectedIssue: 'non_digit' },
  { input: '1234567', expectedIssue: 'too_long' },
  { input: '', expectedIssue: 'empty' },
];

async function main(): Promise<void> {
  loadEnvLocalOverride();
  const env = resolveAppsScriptEnv();
  console.log(
    `[verify-ticket] target=${formatMaskedUrlShape(env.appsScriptUrl)} | token=*** | province=${TARGET_PROVINCE} | date=${TARGET_DATE}`,
  );

  const repository = new SheetsRepository();
  const rows = await repository.query({
    province: TARGET_PROVINCE,
    fromDate: TARGET_DATE,
    toDate: TARGET_DATE,
  });

  const sortedRows = [...rows].sort(
    (a, b) =>
      PRIZE_DISPLAY_ORDER.indexOf(a.prize) -
        PRIZE_DISPLAY_ORDER.indexOf(b.prize) || a.position - b.position,
  );
  assert.equal(
    sortedRows.length,
    18,
    `Expected 18 rows, got ${sortedRows.length}`,
  );

  console.log('');
  console.log(
    `=== STORED ROWS USED (${TARGET_PROVINCE} ${TARGET_DATE}, total=${sortedRows.length}) ===`,
  );
  for (const row of sortedRows) {
    console.log(
      `  ${row.date}  ${row.province}  ${row.prize.padEnd(2, ' ')}#${row.position}  ${row.number.trim()} (${PRIZE_DIGIT_LENGTH[row.prize]}d)`,
    );
  }

  console.log('');
  console.log('=== FORGIVING CHECK RESULTS (2..6 DIGITS, SPACES/DASHES STRIPPED) ===');
  for (const spec of VALID_CASES) {
    const res = checkTicket(spec.input, sortedRows);
    assert.equal(res.ticket, spec.expectedDigits);
    assert.equal(res.digitsProvided, spec.expectedDigits.length);
    assert.equal(res.rowsChecked, spec.expectedRowsChecked);
    assert.deepEqual(
      res.uncheckedPrizes.map((u) => u.prize),
      spec.expectedUnchecked,
    );

    const matchedText =
      res.matches.length > 0
        ? res.matches.map((m) => `${m.prize}(${m.winningNumber})`).join(', ')
        : 'none';
    const uncheckedText =
      res.uncheckedPrizes.length > 0
        ? res.uncheckedPrizes
            .map((u) => `${u.prize}(${u.requiredDigits}d)`)
            .join(', ')
        : 'none';

    console.log(
      `  input=${JSON.stringify(spec.input).padEnd(9, ' ')} -> digits=${res.ticket.padEnd(6, ' ')} (${res.digitsProvided}d) | rowsChecked=${String(res.rowsChecked).padStart(2, ' ')} | isWinner=${String(res.isWinner).padEnd(5, ' ')} | matches=[${matchedText}] | unchecked=[${uncheckedText}]`,
    );
  }

  // Confirm DB match on "992 693"
  const spacedDb = checkTicket('992 693', sortedRows);
  assert.equal(spacedDb.isWinner, true);
  assert.ok(spacedDb.matches.some((m) => m.prize === 'DB'));

  console.log('');
  console.log('=== SOFT HINT / EMPTY CASES ===');
  for (const spec of SOFT_HINT_CASES) {
    const parsed = parseTicketInput(spec.input);
    assert.equal(parsed.ok, false);
    assert.equal(parsed.issue, spec.expectedIssue);

    let threwInvalid = false;
    try {
      checkTicket(spec.input, sortedRows);
    } catch (err: unknown) {
      if (err instanceof InvalidTicketError && err.issue === spec.expectedIssue) {
        threwInvalid = true;
      }
    }
    assert.equal(
      threwInvalid,
      true,
      `Expected InvalidTicketError(${spec.expectedIssue}) for ${JSON.stringify(spec.input)}`,
    );

    const hint = buildTicketInputHint(parsed);
    console.log(
      `  input=${JSON.stringify(spec.input).padEnd(9, ' ')} -> issue=${parsed.issue.padEnd(9, ' ')} | ui=${hint === '' ? '(idle — empty form shows nothing)' : hint}`,
    );
  }

  console.log('');
  console.log('[verify-ticket] ALL ASSERTIONS PASSED.');
}

main().catch((err: unknown) => {
  console.error(
    `[verify-ticket] FAILED: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
});
