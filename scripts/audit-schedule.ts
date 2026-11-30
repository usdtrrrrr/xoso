import {
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  SheetsRepository,
} from '../lib/db';
import {
  compareLineup,
  getAllScheduledProvinces,
  getWeekdayLineup,
  getWeekdayName,
  isProvinceScheduledOnDate,
  normalizeProvinceKey,
} from '../lib/scraper';

const SKIP_TABS = new Set(['test', 'draws']);
const WINDOW_START = '2026-02-10';
const WINDOW_END = '2026-02-24';

function getDateRangeAscending(fromIso: string, toIso: string): string[] {
  const out: string[] = [];
  let cursor = Date.parse(`${fromIso}T00:00:00.000Z`);
  const end = Date.parse(`${toIso}T00:00:00.000Z`);
  while (cursor <= end) {
    out.push(new Date(cursor).toISOString().slice(0, 10));
    cursor += 86_400_000;
  }
  return out;
}

function maskSecrets(input: string, secrets: string[]): string {
  let out = input;
  for (const s of secrets) {
    if (s) out = out.split(s).join('***');
  }
  return out;
}

async function main(): Promise<void> {
  loadEnvLocalOverride();
  const resolved = resolveAppsScriptEnv();
  const secrets = [resolved.appsScriptUrl, resolved.appsScriptToken];

  console.log(
    `[audit-schedule] target=${formatMaskedUrlShape(resolved.appsScriptUrl)} | token=${resolved.appsScriptToken ? '***' : '(missing)'}`,
  );

  const repo = new SheetsRepository();
  const latestMap = await repo.getLatestDatesByProvince();
  const tabNames = Object.keys(latestMap)
    .filter((name) => !SKIP_TABS.has(name.trim().toLowerCase()))
    .sort((a, b) => a.localeCompare(b, 'vi'));

  const scheduledProvinces = getAllScheduledProvinces();
  const scheduledKeys = new Set(scheduledProvinces.map(normalizeProvinceKey));
  const tabKeys = new Set(tabNames.map(normalizeProvinceKey));

  const unscheduledTabs = tabNames.filter((t) => !scheduledKeys.has(normalizeProvinceKey(t)));
  const missingTabs = scheduledProvinces.filter((p) => !tabKeys.has(normalizeProvinceKey(p)));

  console.log(
    `[audit-schedule] Tabs loaded: ${tabNames.length} (scheduled=${scheduledProvinces.length}, unscheduledTabs=${unscheduledTabs.length}, missingTabs=${missingTabs.length})`,
  );

  const byDate = new Map<string, Map<string, { province: string; rows: number }>>();
  const perProvinceDates = new Map<string, Map<string, number>>();
  const wrongWeekdayEntries: Array<{ province: string; date: string; weekday: string; rows: number }> = [];
  let totalRows = 0;

  for (const tab of tabNames) {
    const rows = await repo.query({ province: tab });
    totalRows += rows.length;
    const dateCounts = new Map<string, number>();

    for (const row of rows) {
      dateCounts.set(row.date, (dateCounts.get(row.date) ?? 0) + 1);
    }
    perProvinceDates.set(tab, dateCounts);

    for (const [date, count] of dateCounts.entries()) {
      const bucket = byDate.get(date) ?? new Map<string, { province: string; rows: number }>();
      bucket.set(normalizeProvinceKey(tab), { province: tab, rows: count });
      byDate.set(date, bucket);

      if (!isProvinceScheduledOnDate(date, tab)) {
        wrongWeekdayEntries.push({
          province: tab,
          date,
          weekday: getWeekdayName(date),
          rows: count,
        });
      }
    }
  }

  const allDates = Array.from(byDate.keys()).sort();
  console.log(
    `[audit-schedule] Scanned ${totalRows} rows across ${allDates.length} stored dates (${allDates[0] ?? 'none'}..${allDates[allDates.length - 1] ?? 'none'}).`,
  );

  console.log('\n=== 1. SCHEDULE MISMATCHES ACROSS ALL STORED TABS ===');
  const mismatchedDates: string[] = [];
  for (const date of allDates) {
    const bucket = byDate.get(date)!;
    const actualProvinces = Array.from(bucket.values()).map((v) => v.province);
    const cmp = compareLineup(date, actualProvinces);
    const badCounts = Array.from(bucket.values())
      .filter((v) => v.rows !== 18)
      .map((v) => `${v.province}(${v.rows})`);

    if (!cmp.matches || badCounts.length > 0) {
      const parts: string[] = [];
      if (cmp.missing.length > 0) parts.push(`missing=[${cmp.missing.join(', ')}]`);
      if (cmp.unexpected.length > 0) parts.push(`unexpected=[${cmp.unexpected.join(', ')}]`);
      if (badCounts.length > 0) parts.push(`badRowCounts=[${badCounts.join(', ')}]`);
      mismatchedDates.push(
        `  - ${date} (${cmp.weekday}): stored=[${actualProvinces.join(', ')}] | expected=[${cmp.expected.join(', ')}] | ${parts.join(' ; ')}`,
      );
    }
  }

  console.log(`Wrong-weekday (province, date) entries: ${wrongWeekdayEntries.length}`);
  console.log(`Dates with lineup or row-count mismatches: ${mismatchedDates.length}`);
  if (mismatchedDates.length === 0) {
    console.log('  (none — every stored date matches its weekday lineup with 18 rows per province)');
  } else {
    for (const line of mismatchedDates) console.log(line);
  }

  const windowDates = getDateRangeAscending(WINDOW_START, WINDOW_END);

  console.log(`\n=== 2. DATE-BY-DATE AUDIT (${WINDOW_START}..${WINDOW_END}) ===`);
  for (const date of windowDates) {
    const weekday = getWeekdayName(date);
    const expected = getWeekdayLineup(date);
    const bucket = byDate.get(date);
    const actual = bucket ? Array.from(bucket.values()).map((v) => `${v.province}(${v.rows})`) : [];
    const actualNames = bucket ? Array.from(bucket.values()).map((v) => v.province) : [];
    const cmp = compareLineup(date, actualNames);
    const status = cmp.matches ? 'OK' : `MISMATCH missing=[${cmp.missing.join(', ')}] unexpected=[${cmp.unexpected.join(', ')}]`;
    console.log(
      `  ${date} (${weekday}): stored=[${actual.join(', ')}] | expected=[${expected.join(', ')}] => ${status}`,
    );
  }

  console.log(`\n=== 3. PER-PROVINCE DATES (${WINDOW_START}..${WINDOW_END}) ===`);
  for (const tab of tabNames) {
    const dateCounts = perProvinceDates.get(tab) ?? new Map<string, number>();
    const storedInWindow = windowDates.filter((d) => dateCounts.has(d));
    const expectedInWindow = windowDates.filter((d) => isProvinceScheduledOnDate(d, tab));
    const extras = storedInWindow.filter((d) => !expectedInWindow.includes(d));
    const missing = expectedInWindow.filter((d) => !storedInWindow.includes(d));
    const flags: string[] = [];
    if (extras.length > 0) flags.push(`UNEXPECTED=[${extras.join(', ')}]`);
    if (missing.length > 0) flags.push(`MISSING=[${missing.join(', ')}]`);
    const flagText = flags.length > 0 ? ` | ${flags.join(' ; ')}` : ' | OK';
    const storedLabel = storedInWindow.map((d) => `${d}(${getWeekdayName(d)})`).join(', ') || '(none)';
    console.log(
      `  - ${tab}: [${storedLabel}] (expected: ${expectedInWindow.join(', ')})${flagText}`,
    );
  }

  if (wrongWeekdayEntries.length > 0) {
    console.log('\n=== 4. WRONG-WEEKDAY ENTRIES BY PROVINCE ===');
    for (const item of wrongWeekdayEntries) {
      console.log(
        `  - ${item.province}: ${item.date} (${item.weekday}, rows=${item.rows})`,
      );
    }
  }
  void maskSecrets;
}

main().catch((error: unknown) => {
  const resolved = resolveAppsScriptEnv();
  const secrets = [resolved.appsScriptUrl, resolved.appsScriptToken];
  const msg = error instanceof Error ? error.message : String(error);
  console.error(`[audit-schedule] Failed: ${maskSecrets(msg, secrets)}`);
  process.exit(1);
});
