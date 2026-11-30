import assert from 'node:assert/strict';
import {
  SheetsRepository,
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  type DrawEntry,
  type PrizeCode,
} from '@/lib/db';
import {
  InvalidTicketError,
  PRIZE_DIGIT_LENGTH,
  checkTicket,
} from '@/lib/ticket';

const TARGET_PROVINCE = 'TP.HCM';
const TARGET_DATE = '2026-11-28';
const PRIZE_DISPLAY_ORDER: readonly PrizeCode[] = [
  'G8', 'G7', 'G6', 'G5', 'G4', 'G3', 'G2', 'G1', 'DB',
];

function findG8OnlyTicket(rows: readonly DrawEntry[]): string {
  const g8Row = rows.find((r) => r.prize === 'G8');
  assert.ok(g8Row, 'Expected G8 row in draw');
  const g8Suffix = g8Row.number.trim();

  for (let prefix = 0; prefix < 10000; prefix += 1) {
    const candidate = `${String(prefix).padStart(4, '0')}${g8Suffix}`;
    const result = checkTicket(candidate, rows);
    if (result.matches.length === 1 && result.matches[0].prize === 'G8') {
      return candidate;
    }
  }
  throw new Error('Could not find a G8-only test ticket.');
}

function findNonWinnerTicket(rows: readonly DrawEntry[]): string {
  for (let n = 0; n < 1000000; n += 101) {
    const candidate = String(n).padStart(6, '0');
    const result = checkTicket(candidate, rows);
    if (!result.isWinner && result.matches.length === 0) {
      return candidate;
    }
  }
  throw new Error('Could not find a non-winner test ticket.');
}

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
      PRIZE_DISPLAY_ORDER.indexOf(a.prize) - PRIZE_DISPLAY_ORDER.indexOf(b.prize) ||
      a.position - b.position,
  );
  assert.equal(sortedRows.length, 18, `Expected 18 rows, got ${sortedRows.length}`);

  console.log('');
  console.log(`=== STORED ROWS USED (${TARGET_PROVINCE} ${TARGET_DATE}, total=${sortedRows.length}) ===`);
  for (const row of sortedRows) {
    console.log(
      `  ${row.date}  ${row.province}  ${row.prize.padEnd(2, ' ')}#${row.position}  ${row.number.trim()} (${PRIZE_DIGIT_LENGTH[row.prize]}d)`,
    );
  }

  // Case 1: DB 992693 matches DB
  const dbRes = checkTicket('992693', sortedRows);
  assert.equal(dbRes.isWinner, true, 'DB 992693 must be a winner');
  assert.ok(
    dbRes.matches.some((m) => m.prize === 'DB' && m.winningNumber === '992693'),
    'DB 992693 must match prize DB',
  );

  // Case 2: G8-only ticket matches only G8
  const g8Ticket = findG8OnlyTicket(sortedRows);
  const g8Res = checkTicket(g8Ticket, sortedRows);
  assert.equal(g8Res.isWinner, true);
  assert.equal(g8Res.matches.length, 1);
  assert.equal(g8Res.matches[0].prize, 'G8');

  // Case 3: Non-winner matches nothing
  const nonWinnerTicket = findNonWinnerTicket(sortedRows);
  const loseRes = checkTicket(nonWinnerTicket, sortedRows);
  assert.equal(loseRes.isWinner, false);
  assert.equal(loseRes.matches.length, 0);

  // Case 4: Malformed inputs are rejected
  const malformedInputs = ['', '12345', '1234567', '99269a', '992 693'];
  const rejectedLogs: string[] = [];
  for (const bad of malformedInputs) {
    let rejected = false;
    try {
      checkTicket(bad, sortedRows);
    } catch (err: unknown) {
      if (err instanceof InvalidTicketError) {
        rejected = true;
        rejectedLogs.push(`    REJECTED "${bad}" -> ${err.name}: ${err.message}`);
      }
    }
    assert.equal(rejected, true, `Malformed input "${bad}" must throw InvalidTicketError`);
  }

  console.log('');
  console.log('=== CHECK RESULTS ===');
  console.log(`  1. DB exact ("992693")      -> isWinner=${dbRes.isWinner} | matches=${JSON.stringify(dbRes.matches)}`);
  console.log(`  2. G8-only  ("${g8Ticket}") -> isWinner=${g8Res.isWinner} | matches=${JSON.stringify(g8Res.matches)}`);
  console.log(`  3. Non-win  ("${nonWinnerTicket}") -> isWinner=${loseRes.isWinner} | matches=${JSON.stringify(loseRes.matches)}`);
  console.log(`  4. Malformed (${malformedInputs.length} cases)  -> all rejected with InvalidTicketError:`);
  rejectedLogs.forEach((line) => console.log(line));
  console.log('');
  console.log('[verify-ticket] ALL ASSERTIONS PASSED.');
}

main().catch((err: unknown) => {
  console.error(`[verify-ticket] FAILED: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
