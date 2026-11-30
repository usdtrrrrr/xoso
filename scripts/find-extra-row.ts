import {
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  SheetsRepository,
  type DrawEntry,
} from '../lib/db';
import { getAllScheduledProvinces, normalizeProvinceKey } from '../lib/scraper';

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
    `[find-extra-row] target=${formatMaskedUrlShape(resolved.appsScriptUrl)} | token=${resolved.appsScriptToken ? '***' : '(missing)'}`,
  );

  const repo = new SheetsRepository();
  const latestMap = await repo.getLatestDatesByProvince();
  const allTabs = Object.keys(latestMap).sort((a, b) => a.localeCompare(b, 'vi'));
  const scheduledKeys = new Set(getAllScheduledProvinces().map(normalizeProvinceKey));

  const nonScheduledTabs = allTabs.filter(
    (tab) => !scheduledKeys.has(normalizeProvinceKey(tab)),
  );
  const scheduledTabs = allTabs.filter((tab) =>
    scheduledKeys.has(normalizeProvinceKey(tab)),
  );

  console.log(
    `[find-extra-row] Total tabs from latest=${allTabs.length} (scheduled=${scheduledTabs.length}, nonScheduled=${nonScheduledTabs.length}: [${nonScheduledTabs.join(', ')}])`,
  );

  const nonScheduledRows: Array<{ tab: string; row: DrawEntry }> = [];
  for (const tab of nonScheduledTabs) {
    const rows = await repo.query({ province: tab });
    console.log(
      `[find-extra-row] Non-scheduled tab "${tab}" (latest=${latestMap[tab]}): ${rows.length} row(s)`,
    );
    for (const row of rows) {
      nonScheduledRows.push({ tab, row });
      console.log(`  TAB="${tab}" ROW=${JSON.stringify(row)}`);
    }
  }

  const windowRows = await repo.query({
    fromDate: '2024-11-30',
    toDate: '2026-11-29',
  });
  const inWindowNonScheduled = windowRows.filter(
    (row) => !scheduledKeys.has(normalizeProvinceKey(row.province)),
  );
  const inWindowScheduled = windowRows.length - inWindowNonScheduled.length;

  console.log(
    `[find-extra-row] Window query (2024-11-30..2026-11-29): total=${windowRows.length}, scheduled=${inWindowScheduled}, nonScheduled=${inWindowNonScheduled.length}`,
  );
  for (const row of inWindowNonScheduled) {
    console.log(
      `  EXTRA_IN_WINDOW province/tab="${row.province}" ROW=${JSON.stringify(row)}`,
    );
  }
  void maskSecrets;
}

main().catch((error: unknown) => {
  const resolved = resolveAppsScriptEnv();
  const secrets = [resolved.appsScriptUrl, resolved.appsScriptToken];
  const msg = error instanceof Error ? error.message : String(error);
  console.error(`[find-extra-row] Failed: ${maskSecrets(msg, secrets)}`);
  process.exit(1);
});
