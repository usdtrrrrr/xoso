import { randomInt } from 'node:crypto';
import {
  SheetsRepository,
  buildDrawKey,
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  type DrawEntry,
  type PrizeCode,
} from '@/lib/db';
import { XosoDaiPhatFetcher, getAllScheduledProvinces } from '@/lib/scraper';
import { ALL_LOTO_NUMBERS, extractLoto } from '@/lib/stats';

const AUDIT_SAMPLE_SIZE = 5;
const PRIZE_ORDER: readonly PrizeCode[] = ['DB', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8'];

function checkFingerprints(
  rows: readonly DrawEntry[],
  scheduled: ReadonlySet<string>,
): { drawsChecked: number; collisions: string[] } {
  const byProvDate = new Map<string, Map<string, string[]>>();
  for (const row of rows) {
    const prov = row.province.trim();
    if (!scheduled.has(prov)) continue;
    let dates = byProvDate.get(prov);
    if (!dates) {
      dates = new Map<string, string[]>();
      byProvDate.set(prov, dates);
    }
    const nums = dates.get(row.date) ?? [];
    nums.push(row.number.trim());
    dates.set(row.date, nums);
  }

  let drawsChecked = 0;
  const collisions: string[] = [];
  for (const [province, dates] of byProvDate.entries()) {
    const seen = new Map<string, string>();
    for (const [date, nums] of dates.entries()) {
      drawsChecked += 1;
      const fp = [...nums].sort().join('|');
      const prev = seen.get(fp);
      if (prev) collisions.push(`${province}: ${prev} === ${date} (fp=${fp})`);
      else seen.set(fp, date);
    }
  }
  return { drawsChecked, collisions };
}

function sampleRandomDates(dates: readonly string[], count: number): string[] {
  const pool = [...dates];
  const limit = Math.min(count, pool.length);
  for (let i = 0; i < limit; i += 1) {
    const j = i + randomInt(pool.length - i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, limit).sort();
}

function printTphcm42(tphcmRows: readonly DrawEntry[]): void {
  const matches = tphcmRows
    .filter((r) => r.number.trim().endsWith('42'))
    .sort((a, b) =>
      a.date.localeCompare(b.date) ||
      PRIZE_ORDER.indexOf(a.prize) - PRIZE_ORDER.indexOf(b.prize) ||
      a.position - b.position,
    );
  const byPrize: Record<string, number> = Object.fromEntries(PRIZE_ORDER.map((p) => [p, 0]));
  const byYear: Record<string, number> = {};
  for (const row of matches) {
    byPrize[row.prize] = (byPrize[row.prize] ?? 0) + 1;
    const year = row.date.slice(0, 4);
    byYear[year] = (byYear[year] ?? 0) + 1;
  }
  console.log(`\n=== 2. TP.HCM ROWS ENDING IN "42" (total=${matches.length}) ===`);
  console.log(`  byPrize: ${PRIZE_ORDER.map((p) => `${p}=${byPrize[p]}`).join('  ')}`);
  console.log(`  byYear : ${Object.keys(byYear).sort().map((y) => `${y}=${byYear[y]}`).join('  ')}`);
  console.log('  rows:');
  matches.forEach((r, idx) => {
    console.log(`    ${String(idx + 1).padStart(2, ' ')}. ${r.date}  ${r.prize.padEnd(2, ' ')}#${r.position}  ${r.number.trim()}`);
  });
}

function printTphcmZScores(tphcmRows: readonly DrawEntry[]): void {
  const counts: Record<string, number> = Object.fromEntries(ALL_LOTO_NUMBERS.map((l) => [l, 0]));
  for (const row of tphcmRows) {
    const loto = extractLoto(row.number);
    if (loto !== null) counts[loto] += 1;
  }
  const n = tphcmRows.length;
  const expected = n / 100;
  const sigma = Math.sqrt(n * 0.01 * 0.99);
  const scored = ALL_LOTO_NUMBERS.map((loto) => ({
    loto,
    count: counts[loto],
    z: (counts[loto] - expected) / sigma,
  }));

  console.log(`\n=== 3. TP.HCM LOTO 00-99 Z-SCORES (n=${n}, expected=${expected.toFixed(2)}, sigma=${sigma.toFixed(4)}) ===`);
  for (let i = 0; i < 100; i += 10) {
    console.log(`  ${scored.slice(i, i + 10).map((s) => `${s.loto}:${s.z >= 0 ? '+' : ''}${s.z.toFixed(2)}`).join(' ')}`);
  }
  const byDesc = [...scored].sort((a, b) => b.z - a.z || a.loto.localeCompare(b.loto));
  const byAsc = [...scored].sort((a, b) => a.z - b.z || a.loto.localeCompare(b.loto));
  console.log('  Top 5 highest z-score:');
  for (const s of byDesc.slice(0, 5)) {
    console.log(`    loto=${s.loto}  count=${String(s.count).padStart(2, ' ')}  z=${s.z >= 0 ? '+' : ''}${s.z.toFixed(3)}`);
  }
  console.log('  Top 5 lowest z-score:');
  for (const s of byAsc.slice(0, 5)) {
    console.log(`    loto=${s.loto}  count=${String(s.count).padStart(2, ' ')}  z=${s.z >= 0 ? '+' : ''}${s.z.toFixed(3)}`);
  }
}

async function auditRandomDates(
  rows: readonly DrawEntry[],
  scheduled: ReadonlySet<string>,
): Promise<number> {
  const byDate = new Map<string, DrawEntry[]>();
  for (const row of rows) {
    if (!scheduled.has(row.province.trim())) continue;
    const list = byDate.get(row.date) ?? [];
    list.push(row);
    byDate.set(row.date, list);
  }
  const sampled = sampleRandomDates(Array.from(byDate.keys()), AUDIT_SAMPLE_SIZE);
  const fetcher = new XosoDaiPhatFetcher({ delayMs: 1000 });
  let totalDiffs = 0;

  console.log(`\n=== 4. LIVE SOURCE AUDIT (${sampled.length} RANDOM STORED DATES, READ-ONLY) ===`);
  for (const date of sampled) {
    const storedList = byDate.get(date) ?? [];
    const liveList = await fetcher.fetchByDate(date);
    const storedMap = new Map(storedList.map((e) => [buildDrawKey(e), e.number.trim()]));
    const liveMap = new Map(liveList.map((e) => [buildDrawKey(e), e.number.trim()]));
    const keys = Array.from(new Set([...storedMap.keys(), ...liveMap.keys()])).sort();
    const diffs = keys
      .filter((k) => storedMap.get(k) !== liveMap.get(k))
      .map((k) => `    DIFF ${k}: stored=${storedMap.get(k) ?? '(missing)'} vs live=${liveMap.get(k) ?? '(missing)'}`);

    totalDiffs += diffs.length + (liveList.length === 0 ? 1 : 0);
    console.log(`  ${date}: stored=${storedList.length} live=${liveList.length} diffs=${diffs.length}`);
    if (diffs.length === 0 && liveList.length > 0) console.log('    (0 diffs — exact match)');
    else diffs.forEach((line) => console.log(line));
  }
  return totalDiffs;
}

async function main(): Promise<void> {
  loadEnvLocalOverride();
  const env = resolveAppsScriptEnv();
  console.log(`[verify-integrity] target=${formatMaskedUrlShape(env.appsScriptUrl)} | token=***`);

  const allRows = await new SheetsRepository().getAll();
  const scheduled = new Set(getAllScheduledProvinces());
  console.log(`[verify-integrity] loadedRows=${allRows.length} | scheduledProvinces=${scheduled.size}`);

  const fp = checkFingerprints(allRows, scheduled);
  console.log('\n=== 1. PER-PROVINCE SORTED-18 FINGERPRINT CHECK ===');
  console.log(`  drawsFingerprinted=${fp.drawsChecked} | collisions=${fp.collisions.length}`);
  fp.collisions.forEach((col) => console.log(`  COLLISION: ${col}`));

  const tphcmRows = allRows.filter((r) => r.province.trim() === 'TP.HCM');
  printTphcm42(tphcmRows);
  printTphcmZScores(tphcmRows);
  const auditDiffs = await auditRandomDates(allRows, scheduled);

  if (fp.collisions.length > 0 || auditDiffs > 0) {
    console.error(`[verify-integrity] FAILED: collisions=${fp.collisions.length}, auditDiffs=${auditDiffs}`);
    process.exit(1);
  }
  console.log('\n[verify-integrity] ALL CHECKS PASSED (0 collisions, 0 live audit diffs).');
}

main().catch((err: unknown) => {
  console.error(`[verify-integrity] ERROR: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
