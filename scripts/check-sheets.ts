import fs from 'node:fs';
import path from 'node:path';
import {
  SheetsRepository,
  type AppsScriptAction,
  type DrawEntry,
} from '../lib/db';

function loadEnvLocal(): boolean {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) {
    return false;
  }

  const content = fs.readFileSync(envPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }

  return true;
}

function maskSecrets(input: string): string {
  const secrets = [
    process.env.APPS_SCRIPT_URL?.trim(),
    process.env.APPS_SCRIPT_TOKEN?.trim(),
  ].filter((value): value is string => Boolean(value));

  let masked = input;
  for (const secret of secrets) {
    masked = masked.split(secret).join('***');
  }
  return masked;
}

const TEST_ROW: DrawEntry = {
  date: '2026-11-28',
  province: 'TEST',
  prize: 'DB',
  position: 1,
  number: '123456',
};

async function main(): Promise<void> {
  const loadedLocal = loadEnvLocal();
  const hasUrl = Boolean(process.env.APPS_SCRIPT_URL?.trim());
  const hasToken = Boolean(process.env.APPS_SCRIPT_TOKEN?.trim());

  console.log(
    `[check-sheets] env source: ${loadedLocal ? '.env.local + process.env' : 'process.env'} | APPS_SCRIPT_URL=${hasUrl ? '***' : '(missing)'} | APPS_SCRIPT_TOKEN=${hasToken ? '***' : '(missing)'}`,
  );

  let stepLabel = 'init';
  const repo = new SheetsRepository({
    onRawResponse: (action: AppsScriptAction, rawJson: unknown) => {
      const formatted = maskSecrets(JSON.stringify(rawJson, null, 2));
      console.log(`[${stepLabel}] raw ${action} response:\n${formatted}`);
    },
  });

  stepLabel = '1. latest';
  const latest = await repo.getLatestDatesByProvince();
  console.log(
    `[1. latest] parsed keys: ${Object.keys(latest).length}`,
  );

  stepLabel = '2. upsert #1 (TEST)';
  const firstUpsert = await repo.upsertMany([TEST_ROW]);
  console.log(
    `[2. upsert #1 (TEST)] parsed: ${JSON.stringify(firstUpsert)}`,
  );

  stepLabel = '3. upsert #2 (TEST duplicate)';
  const secondUpsert = await repo.upsertMany([TEST_ROW]);
  console.log(
    `[3. upsert #2 (TEST duplicate)] parsed: ${JSON.stringify(secondUpsert)}`,
  );

  stepLabel = '4. query (TEST)';
  const queried = await repo.query({ province: 'TEST' });
  console.log(
    `[4. query (TEST)] parsed count: ${queried.length}`,
  );

  console.log('[check-sheets] All live SheetsRepository checks succeeded.');
}

main().catch((error: unknown) => {
  const rawMessage = error instanceof Error ? error.message : String(error);
  console.error(`[check-sheets] Failed: ${maskSecrets(rawMessage)}`);
  process.exit(1);
});
