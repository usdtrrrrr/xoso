import {
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  SheetsRepository,
  type AppsScriptAction,
  type DrawEntry,
} from '../lib/db';

function maskSecrets(input: string, secrets: string[]): string {
  let masked = input;
  for (const secret of secrets) {
    if (secret) {
      masked = masked.split(secret).join('***');
    }
  }
  return masked;
}

const TEST_ROW: DrawEntry = {
  date: '2026-11-28',
  province: 'TEST',
  prize: 'DB',
  position: 1,
  number: '482915',
};

async function main(): Promise<void> {
  loadEnvLocalOverride();
  const resolved = resolveAppsScriptEnv();
  const secrets = [resolved.appsScriptUrl, resolved.appsScriptToken];

  const urlShape = formatMaskedUrlShape(resolved.appsScriptUrl);
  const tokenDisplay = resolved.appsScriptToken ? '***' : '(missing)';

  console.log(
    `[check-sheets] env: .env.local=${resolved.hasEnvLocal ? 'present (overrides process.env)' : 'absent'} | urlSource=${resolved.urlSource} | tokenSource=${resolved.tokenSource}`,
  );
  console.log(
    `[check-sheets] APPS_SCRIPT_URL=${urlShape} | APPS_SCRIPT_TOKEN=${tokenDisplay}`,
  );

  let stepLabel = 'init';
  const repo = new SheetsRepository({
    onRawResponse: (action: AppsScriptAction, rawJson: unknown) => {
      const formatted = maskSecrets(JSON.stringify(rawJson, null, 2), secrets);
      console.log(`[${stepLabel}] raw ${action} response:\n${formatted}`);
    },
  });

  try {
    stepLabel = '1. latest';
    const latest = await repo.getLatestDatesByProvince();
    console.log(`[1. latest] parsed: ${JSON.stringify(latest)}`);

    stepLabel = '2. upsert #1 (TEST)';
    const firstUpsert = await repo.upsertMany([TEST_ROW]);
    console.log(`[2. upsert #1 (TEST)] parsed: ${JSON.stringify(firstUpsert)}`);

    stepLabel = '3. upsert #2 (TEST duplicate)';
    const secondUpsert = await repo.upsertMany([TEST_ROW]);
    console.log(
      `[3. upsert #2 (TEST duplicate)] parsed: ${JSON.stringify(secondUpsert)}`,
    );

    stepLabel = '4. query (TEST)';
    const queried = await repo.query({ province: 'TEST' });
    console.log(
      `[4. query (TEST)] parsed (${queried.length} row(s)): ${maskSecrets(JSON.stringify(queried), secrets)}`,
    );

    console.log('[check-sheets] All live SheetsRepository checks succeeded.');
  } catch (error: unknown) {
    const rawMessage = error instanceof Error ? error.message : String(error);
    console.error(`[check-sheets] Failed: ${maskSecrets(rawMessage, secrets)}`);
    process.exit(1);
  }
}

main();
