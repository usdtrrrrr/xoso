import fs from 'node:fs';
import path from 'node:path';
import {
  getAllScheduledProvinces,
  getWeekdayLineup,
  isDateLineupStored,
  normalizeProvinceKey,
  XosoDaiPhatFetcher,
  XSMN_WEEKDAY_LINEUP,
} from '../lib/scraper';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

async function main(): Promise<void> {
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
  console.log('=== XSMN WEEKDAY LINEUP ===');
  for (let d = 0; d <= 6; d += 1) {
    const lineup = XSMN_WEEKDAY_LINEUP[d as keyof typeof XSMN_WEEKDAY_LINEUP];
    console.log(`  ${dayLabels[d]} (${lineup.length}): ${lineup.join(', ')}`);
  }
  const allProvinces = getAllScheduledProvinces();
  console.log(`Total unique scheduled provinces: ${allProvinces.length}`);
  assert(allProvinces.length === 21, `Expected 21 provinces, got ${allProvinces.length}`);

  const fixturePath = path.join(
    process.cwd(),
    'tests',
    'fixtures',
    'xsmn-2026-11-29.html',
  );
  const fixtureHtml = fs.readFileSync(fixturePath, 'utf8');
  const logs: string[] = [];
  const fetcher = new XosoDaiPhatFetcher({
    onLog: (msg) => {
      logs.push(msg);
      console.log(`  [log] ${msg}`);
    },
  });

  console.log('\n=== CASE 1: Valid page (2026-11-29 Sun) ===');
  const validRows = fetcher.parseAndValidateHtml(fixtureHtml, '2026-11-29');
  console.log(
    `  parsedRows=${validRows.length}, rejection=${fetcher.getRejectionReason('2026-11-29') ?? 'none'}`,
  );
  assert(validRows.length === 54, `Expected 54 rows, got ${validRows.length}`);
  assert(!fetcher.getRejectionReason('2026-11-29'), 'Expected no rejection');

  console.log('\n=== CASE 2: Displayed draw date differs from requested ===');
  const wrongDateRows = fetcher.parseAndValidateHtml(fixtureHtml, '2026-11-28');
  console.log(`  parsedRows=${wrongDateRows.length}`);
  assert(wrongDateRows.length === 0, 'Expected 0 rows on date mismatch');
  assert(
    Boolean(fetcher.getRejectionReason('2026-11-28')?.includes('2026-11-29')),
    'Expected rejection to cite displayed date 2026-11-29',
  );

  console.log('\n=== CASE 3: Provinces differ from weekday lineup ===');
  const wrongProvinceHtml = fixtureHtml.replace(/Kiên Giang/g, 'Bến Tre');
  const wrongProvRows = fetcher.parseAndValidateHtml(
    wrongProvinceHtml,
    '2026-11-29',
  );
  console.log(`  parsedRows=${wrongProvRows.length}`);
  assert(wrongProvRows.length === 0, 'Expected 0 rows on lineup mismatch');
  assert(
    Boolean(fetcher.getRejectionReason('2026-11-29')?.includes('Sun lineup')),
    'Expected rejection to cite Sun lineup mismatch',
  );

  console.log('\n=== CASE 4: Date completion requires ALL lineup provinces ===');
  const wrongThree = new Map<string, number>([
    [normalizeProvinceKey('Tiền Giang'), 18],
    [normalizeProvinceKey('Kiên Giang'), 18],
    [normalizeProvinceKey('Bến Tre'), 18],
  ]);
  const partialTwo = new Map<string, number>([
    [normalizeProvinceKey('Tiền Giang'), 18],
    [normalizeProvinceKey('Kiên Giang'), 18],
  ]);
  const exactThree = new Map<string, number>(
    getWeekdayLineup('2026-11-29').map((p) => [normalizeProvinceKey(p), 18]),
  );

  const doneWrong = isDateLineupStored('2026-11-29', wrongThree);
  const donePartial = isDateLineupStored('2026-11-29', partialTwo);
  const doneExact = isDateLineupStored('2026-11-29', exactThree);
  console.log(
    `  wrong3=${doneWrong}, partial2=${donePartial}, exactLineup=${doneExact}`,
  );
  assert(!doneWrong, '3 wrong provinces must NOT mark date complete');
  assert(!donePartial, '2/3 lineup provinces must NOT mark date complete');
  assert(doneExact, 'All 3 Sunday lineup provinces must mark date complete');

  console.log('\n=== CASE 5: Live empty/future page rejected ===');
  const futureRows = await fetcher.fetchByDate('2026-12-31');
  console.log(`  2026-12-31 parsedRows=${futureRows.length}`);
  assert(futureRows.length === 0, 'Expected 0 rows for future date 2026-12-31');
  assert(
    Boolean(fetcher.getRejectionReason('2026-12-31')),
    'Expected rejection reason for 2026-12-31',
  );

  console.log(`\nALL SCHEDULE CHECKS PASSED (${logs.length} rejection log(s) captured).`);
}

main().catch((error: unknown) => {
  const msg = error instanceof Error ? error.message : String(error);
  console.error(`[verify-schedule] Failed: ${msg}`);
  process.exit(1);
});
