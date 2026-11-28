import fs from 'node:fs';
import path from 'node:path';
import {
  SheetsRepository,
  type AppsScriptAction,
  type DrawEntry,
} from '../lib/db';

function loadEnvLocal(): string | null {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) {
    return null;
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

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }

  return envPath;
}

const TEST_ROW: DrawEntry = {
  date: '2026-11-28',
  province: 'TEST',
  prize: 'DB',
  position: 1,
  number: '123456',
};

async function main(): Promise<void> {
  const loadedEnvPath = loadEnvLocal();
  if (!loadedEnvPath) {
    console.warn('[check-sheets] .env.local not found; using process.env');
  }

  let stepLabel = 'init';
  const repo = new SheetsRepository({
    onRawResponse: (action: AppsScriptAction, rawJson: unknown) => {
      console.log(`[${stepLabel}] raw ${action} response:`);
      console.log(JSON.stringify(rawJson, null, 2));
    },
  });

  stepLabel = '1. latest';
  await repo.getLatestDatesByProvince();

  stepLabel = '2. upsert #1 (TEST)';
  await repo.upsertMany([TEST_ROW]);

  stepLabel = '3. upsert #2 (TEST duplicate)';
  await repo.upsertMany([TEST_ROW]);

  stepLabel = '4. query (TEST)';
  await repo.query({ province: 'TEST' });

  console.log('[check-sheets] All live SheetsRepository checks succeeded.');
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[check-sheets] Failed: ${message}`);
  process.exit(1);
});
