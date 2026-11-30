import {
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  SheetsRepository,
} from '../lib/db';
import {
  resolveClockDate,
  runDailySync,
  XosoDaiPhatFetcher,
} from '../lib/scraper';

function maskSecrets(input: string, secrets: string[]): string {
  let output = input;
  for (const secret of secrets) {
    if (secret) {
      output = output.split(secret).join('***');
    }
  }
  return output;
}

async function main(): Promise<void> {
  loadEnvLocalOverride();
  const resolved = resolveAppsScriptEnv();
  const secrets = [resolved.appsScriptUrl, resolved.appsScriptToken];
  const clockOverride = process.env.DAILY_SYNC_NOW;
  const now = resolveClockDate(clockOverride);

  const log = (line: string): void => {
    console.log(maskSecrets(line, secrets));
  };

  log(
    `[daily-sync] target=${formatMaskedUrlShape(resolved.appsScriptUrl)} | token=${resolved.appsScriptToken ? '***' : '(missing)'} | clockOverride=${clockOverride?.trim() || 'none'}`,
  );

  const repository = new SheetsRepository();
  const result = await runDailySync(repository, {
    now,
    days: 3,
    batchSize: 500,
    createFetcher: () => new XosoDaiPhatFetcher({ onLog: log }),
    onLog: log,
  });

  console.log('\n=== DAILY SYNC SUMMARY ===');
  console.log(
    maskSecrets(
      JSON.stringify(
        {
          clockHcm: result.clockHcm,
          todayHcm: result.todayHcm,
          afterCutoff: result.afterCutoff,
          todayDeferred: result.todayDeferred,
          window: result.window,
          attempts: result.attempts,
          skippedDates: result.skippedDates,
          fetchedDates: result.fetchedDates,
          inserted: result.inserted,
          updated: result.updated,
          complete: result.complete,
          incompleteCount: result.incompleteDates.length,
        },
        null,
        2,
      ),
      secrets,
    ),
  );

  if (!result.complete) {
    console.error('\n=== INCOMPLETE DATES ===');
    for (const item of result.incompleteDates) {
      console.error(`- ${item.date}: ${maskSecrets(item.error, secrets)}`);
    }
    process.exit(1);
  }
}

main().catch((error: unknown) => {
  const resolved = resolveAppsScriptEnv();
  const secrets = [resolved.appsScriptUrl, resolved.appsScriptToken];
  const msg = error instanceof Error ? error.message : String(error);
  console.error(`[daily-sync] Fatal error: ${maskSecrets(msg, secrets)}`);
  process.exit(1);
});
