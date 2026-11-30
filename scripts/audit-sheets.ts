import {
  buildDrawKey,
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  SheetsRepository,
  type DrawEntry,
  type PrizeCode,
} from '../lib/db';

const SKIP_TABS = new Set(['test', 'draws']);

const EXPECTED_PRIZES: ReadonlyArray<{
  prize: PrizeCode;
  count: number;
  digits: number;
}> = [
  { prize: 'G8', count: 1, digits: 2 },
  { prize: 'G7', count: 1, digits: 3 },
  { prize: 'G6', count: 3, digits: 4 },
  { prize: 'G5', count: 1, digits: 4 },
  { prize: 'G4', count: 7, digits: 5 },
  { prize: 'G3', count: 2, digits: 5 },
  { prize: 'G2', count: 1, digits: 5 },
  { prize: 'G1', count: 1, digits: 5 },
  { prize: 'DB', count: 1, digits: 6 },
];

function validateProvinceRows(province: string, rows: DrawEntry[]): string[] {
  const errors: string[] = [];
  const seenKeys = new Set<string>();
  const byDate = new Map<string, DrawEntry[]>();

  for (const row of rows) {
    const key = buildDrawKey(row);
    if (seenKeys.has(key)) {
      errors.push(`Duplicate key: ${key}`);
    }
    seenKeys.add(key);

    const bucket = byDate.get(row.date) ?? [];
    bucket.push(row);
    byDate.set(row.date, bucket);
  }

  for (const [date, dateRows] of byDate.entries()) {
    if (dateRows.length !== 18) {
      errors.push(`${province} ${date}: expected 18 rows, got ${dateRows.length}`);
      continue;
    }

    for (const spec of EXPECTED_PRIZES) {
      const prizeRows = dateRows.filter((r) => r.prize === spec.prize);
      if (prizeRows.length !== spec.count) {
        errors.push(
          `${province} ${date} ${spec.prize}: expected ${spec.count} row(s), got ${prizeRows.length}`,
        );
        continue;
      }

      for (const r of prizeRows) {
        if (!/^\d+$/.test(r.number) || r.number.length !== spec.digits) {
          errors.push(
            `${province} ${date} ${spec.prize}#${r.position}: invalid number "${r.number}" (expected ${spec.digits} digits)`,
          );
        }
      }
    }
  }

  return errors;
}

async function main(): Promise<void> {
  loadEnvLocalOverride();
  const resolved = resolveAppsScriptEnv();
  const validate = process.argv.includes('--validate');

  console.log(
    `[audit-sheets] target=${formatMaskedUrlShape(resolved.appsScriptUrl)} | token=${resolved.appsScriptToken ? '***' : '(missing)'} | validate=${validate}`,
  );

  const repo = new SheetsRepository();
  const latestMap = await repo.getLatestDatesByProvince();
  const provinces = Object.keys(latestMap)
    .filter((name) => !SKIP_TABS.has(name.trim().toLowerCase()))
    .sort((a, b) => a.localeCompare(b, 'vi'));

  console.log(`[audit-sheets] latest (${provinces.length} province tabs):`);

  let totalRows = 0;
  let totalProvinceDates = 0;
  const allErrors: string[] = [];

  for (const province of provinces) {
    const rows = await repo.query({ province });
    const distinctDates = new Set(rows.map((r) => r.date)).size;
    totalRows += rows.length;
    totalProvinceDates += distinctDates;

    console.log(
      `  - ${province}: rows=${rows.length} | dates=${distinctDates} | latest=${latestMap[province]}`,
    );

    if (validate) {
      const errs = validateProvinceRows(province, rows);
      allErrors.push(...errs);
    }
  }

  console.log(
    `[audit-sheets] TOTAL: tabs=${provinces.length} | province-dates=${totalProvinceDates} | rows=${totalRows}`,
  );

  if (validate) {
    if (allErrors.length > 0) {
      console.error(`[audit-sheets] VALIDATION FAILED (${allErrors.length} issues):`);
      for (const err of allErrors.slice(0, 50)) {
        console.error(`  ! ${err}`);
      }
      process.exit(1);
    }
    console.log(
      `[audit-sheets] VALIDATION PASSED: all ${totalProvinceDates} province-dates have 18 valid rows and 0 duplicate keys.`,
    );
  }
}

main().catch((error: unknown) => {
  const msg = error instanceof Error ? error.message : String(error);
  console.error(`[audit-sheets] Failed: ${msg}`);
  process.exit(1);
});
