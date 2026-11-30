import assert from 'node:assert/strict';
import {
  SheetsRepository,
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
} from '@/lib/db';
import {
  NUMBERS_PER_DRAW,
  lotoFrequency,
  lotoGan,
  specialPrizeStats,
  type SpecialPrizeResult,
} from '@/lib/stats';

function parseProvinceArg(argv: readonly string[]): string {
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--province' && argv[i + 1]) {
      return argv[i + 1].trim();
    }
  }
  return 'TP.HCM';
}

function sumValues(record: Record<string, number>): number {
  return Object.values(record).reduce((acc, value) => acc + value, 0);
}

function formatDigitRow(counts: Record<string, number>): string {
  return Object.entries(counts)
    .map(([digit, count]) => `${digit}:${String(count).padStart(2, ' ')}`)
    .join('  ');
}

function assertSpecialTotals(label: string, result: SpecialPrizeResult): void {
  const headTotal = sumValues(result.head);
  const tailTotal = sumValues(result.tail);
  const sumTotal = sumValues(result.sum);
  const twoDigitTotal = sumValues(result.twoDigit);
  assert.equal(Object.keys(result.head).length, 10, `${label}: head must have 10 digits`);
  assert.equal(Object.keys(result.tail).length, 10, `${label}: tail must have 10 digits`);
  assert.equal(Object.keys(result.sum).length, 10, `${label}: sum must have 10 digits`);
  assert.equal(Object.keys(result.twoDigit).length, 100, `${label}: twoDigit must have 100 keys`);
  assert.equal(headTotal, result.drawsCounted, `${label}: head total mismatch`);
  assert.equal(tailTotal, result.drawsCounted, `${label}: tail total mismatch`);
  assert.equal(sumTotal, result.drawsCounted, `${label}: sum total mismatch`);
  assert.equal(twoDigitTotal, result.drawsCounted, `${label}: twoDigit total mismatch`);
  assert.equal(result.latest.length, Math.min(10, result.drawsCounted), `${label}: latest length mismatch`);
}

function printSpecialSection(title: string, result: SpecialPrizeResult): void {
  const top5TwoDigit = Object.entries(result.twoDigit)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([loto, count]) => `${loto}(${count})`)
    .join(', ');

  console.log('');
  console.log(`=== ${title} ===`);
  console.log(
    `  draws=${result.drawsCounted} | window=${result.fromDate ?? 'none'}..${result.toDate ?? 'none'} | top5(00-99)=${top5TwoDigit}`,
  );
  console.log(`  head(0-9): ${formatDigitRow(result.head)}`);
  console.log(`  tail(0-9): ${formatDigitRow(result.tail)}`);
  console.log(`  sum (0-9): ${formatDigitRow(result.sum)}`);
  console.log('  latest 10 DB:');
  result.latest.forEach((draw, idx) => {
    const rank = String(idx + 1).padStart(2, ' ');
    console.log(
      `    #${rank}  ${draw.date}  DB=${draw.number}  loto=${draw.loto} (head=${draw.head}, tail=${draw.tail}, sum=${draw.sum})`,
    );
  });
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
  const specialAll = specialPrizeStats(entries, { province });
  const specialMon = specialPrizeStats(entries, { province, weekday: 'Mon' });
  const specialSat = specialPrizeStats(entries, { province, weekday: 'Sat' });

  console.log(
    `[verify-stats] loadedRows=${entries.length} | drawsCounted=${freqAll.drawsCounted} | window=${freqAll.fromDate ?? 'none'}..${freqAll.toDate ?? 'none'}`,
  );

  assert.equal(freqAll.items.length, 100);
  assert.equal(gan.items.length, 100);
  assert.equal(gan.drawsCounted, freqAll.drawsCounted);

  const sumAll = freqAll.items.reduce((acc, item) => acc + item.count, 0);
  const expectedAll = NUMBERS_PER_DRAW * freqAll.drawsCounted;
  assert.equal(sumAll, expectedAll);
  assert.equal(freqAll.totalOccurrences, expectedAll);

  const sumLast30 = freqLast30.items.reduce((acc, item) => acc + item.count, 0);
  const expectedLast30 = NUMBERS_PER_DRAW * freqLast30.drawsCounted;
  assert.equal(sumLast30, expectedLast30);

  for (const item of gan.items) {
    assert.ok(item.longestGap >= item.drawsSinceLast);
  }

  assertSpecialTotals('special(all)', specialAll);
  assertSpecialTotals('special(Mon)', specialMon);
  assertSpecialTotals('special(Sat)', specialSat);
  assert.equal(specialAll.drawsCounted, freqAll.drawsCounted);
  if (province === 'TP.HCM') {
    assert.equal(specialMon.drawsCounted + specialSat.drawsCounted, specialAll.drawsCounted);
  }

  console.log('');
  console.log('=== ASSERTIONS ===');
  console.log(`  PASS: totalFrequency(all) = ${sumAll} === 18 x ${freqAll.drawsCounted} (${expectedAll})`);
  console.log(`  PASS: totalFrequency(lastDraws=30) = ${sumLast30} === 18 x ${freqLast30.drawsCounted} (${expectedLast30})`);
  console.log('  PASS: 100 loto buckets (00-99) verified; longestGap >= drawsSinceLast for all 100 numbers');
  console.log(`  PASS: specialPrize(all) head/tail/sum/twoDigit each total ${specialAll.drawsCounted} DB draws`);
  console.log(`  PASS: specialPrize(Mon) totals ${specialMon.drawsCounted} DB draws; specialPrize(Sat) totals ${specialSat.drawsCounted} DB draws (Mon+Sat=${specialMon.drawsCounted + specialSat.drawsCounted})`);

  const top10Frequent = [...freqAll.items]
    .sort((a, b) => b.count - a.count || a.loto.localeCompare(b.loto))
    .slice(0, 10);

  console.log('');
  console.log(`=== TOP 10 MOST FREQUENT (${province}, ${freqAll.drawsCounted} draws) ===`);
  top10Frequent.forEach((item, idx) => {
    console.log(
      `  #${String(idx + 1).padStart(2, ' ')}  loto=${item.loto}  count=${String(item.count).padStart(3, ' ')}  lastSeen=${item.lastSeenDate ?? 'never'}`,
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
  top10Gan.forEach((item, idx) => {
    console.log(
      `  #${String(idx + 1).padStart(2, ' ')}  loto=${item.loto}  drawsSinceLast=${String(item.drawsSinceLast).padStart(2, ' ')}  longestGap=${String(item.longestGap).padStart(2, ' ')}  lastSeen=${item.lastSeenDate ?? 'never'}`,
    );
  });

  printSpecialSection(`SPECIAL PRIZE DB — ALL (${province})`, specialAll);
  printSpecialSection(`SPECIAL PRIZE DB — MONDAY ONLY (${province})`, specialMon);
  printSpecialSection(`SPECIAL PRIZE DB — SATURDAY ONLY (${province})`, specialSat);
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[verify-stats] FAILED: ${message}`);
  process.exit(1);
});
