import assert from 'node:assert/strict';
import {
  SheetsRepository,
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
} from '@/lib/db';
import { NUMBERS_PER_DRAW, lotoFrequency, lotoGan } from '@/lib/stats';

function parseProvinceArg(argv: readonly string[]): string {
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--province' && argv[i + 1]) {
      return argv[i + 1].trim();
    }
  }
  return 'TP.HCM';
}

async function main(): Promise<void> {
  loadEnvLocalOverride();
  const env = resolveAppsScriptEnv();
  const province = parseProvinceArg(process.argv.slice(2));

  console.log(
    `[verify-stats] target=${formatMaskedUrlShape(env.appsScriptUrl)} | token=*** | province=${province}`,
  );

  const repository = new SheetsRepository();
  const entries = await repository.query({ province });

  const freqAll = lotoFrequency(entries, { province });
  const freqLast30 = lotoFrequency(entries, { province, lastDraws: 30 });
  const gan = lotoGan(entries, province);

  console.log(
    `[verify-stats] loadedRows=${entries.length} | drawsCounted=${freqAll.drawsCounted} | window=${freqAll.fromDate ?? 'none'}..${freqAll.toDate ?? 'none'}`,
  );

  // Assertions: 100 loto slots and total frequency === 18 * drawsCounted
  assert.equal(freqAll.items.length, 100, 'lotoFrequency must return 100 items (00-99)');
  assert.equal(gan.items.length, 100, 'lotoGan must return 100 items (00-99)');
  assert.equal(
    gan.drawsCounted,
    freqAll.drawsCounted,
    'lotoGan and lotoFrequency must count the same number of draws',
  );

  const sumAll = freqAll.items.reduce((acc, item) => acc + item.count, 0);
  const expectedAll = NUMBERS_PER_DRAW * freqAll.drawsCounted;
  assert.equal(
    sumAll,
    expectedAll,
    `Expected total frequency ${expectedAll}, got ${sumAll}`,
  );
  assert.equal(
    freqAll.totalOccurrences,
    expectedAll,
    `Expected totalOccurrences ${expectedAll}, got ${freqAll.totalOccurrences}`,
  );

  const sumLast30 = freqLast30.items.reduce((acc, item) => acc + item.count, 0);
  const expectedLast30 = NUMBERS_PER_DRAW * freqLast30.drawsCounted;
  assert.equal(
    sumLast30,
    expectedLast30,
    `Expected last-30 total frequency ${expectedLast30}, got ${sumLast30}`,
  );

  for (const item of gan.items) {
    assert.ok(
      item.longestGap >= item.drawsSinceLast,
      `loto ${item.loto}: longestGap (${item.longestGap}) must be >= drawsSinceLast (${item.drawsSinceLast})`,
    );
  }

  console.log('');
  console.log('=== ASSERTIONS ===');
  console.log(
    `  PASS: totalFrequency(all) = ${sumAll} === 18 x ${freqAll.drawsCounted} (${expectedAll})`,
  );
  console.log(
    `  PASS: totalFrequency(lastDraws=30) = ${sumLast30} === 18 x ${freqLast30.drawsCounted} (${expectedLast30})`,
  );
  console.log(
    `  PASS: 100 loto buckets (00-99) verified; longestGap >= drawsSinceLast for all 100 numbers`,
  );

  const top10Frequent = [...freqAll.items]
    .sort((a, b) => b.count - a.count || a.loto.localeCompare(b.loto))
    .slice(0, 10);

  console.log('');
  console.log(`=== TOP 10 MOST FREQUENT (${province}, ${freqAll.drawsCounted} draws) ===`);
  top10Frequent.forEach((item, index) => {
    const rank = String(index + 1).padStart(2, ' ');
    console.log(
      `  #${rank}  loto=${item.loto}  count=${String(item.count).padStart(3, ' ')}  lastSeen=${item.lastSeenDate ?? 'never'}`,
    );
  });

  const top10Gan = [...gan.items]
    .sort(
      (a, b) =>
        b.drawsSinceLast - a.drawsSinceLast ||
        b.longestGap - a.longestGap ||
        a.loto.localeCompare(b.loto),
    )
    .slice(0, 10);

  console.log('');
  console.log(`=== TOP 10 LOTO GAN (${province}, ${gan.drawsCounted} draws) ===`);
  top10Gan.forEach((item, index) => {
    const rank = String(index + 1).padStart(2, ' ');
    console.log(
      `  #${rank}  loto=${item.loto}  drawsSinceLast=${String(item.drawsSinceLast).padStart(2, ' ')}  longestGap=${String(item.longestGap).padStart(2, ' ')}  lastSeen=${item.lastSeenDate ?? 'never'}`,
    );
  });
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[verify-stats] FAILED: ${message}`);
  process.exit(1);
});
