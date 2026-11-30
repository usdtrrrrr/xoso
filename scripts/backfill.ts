import {
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  SheetsRepository,
} from '../lib/db';
import { runBackfill, XosoDaiPhatFetcher } from '../lib/scraper';

interface CliArgs {
  days: number;
  dryRun: boolean;
  startDate?: string;
  limit?: number;
  countTotal: boolean;
}

function parseCliArgs(argv: string[]): CliArgs {
  let days = 730;
  let dryRun = false;
  let startDate: string | undefined;
  let limit: number | undefined;
  let countTotal = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--count-total') {
      countTotal = true;
    } else if (arg === '--days' && argv[i + 1]) {
      days = Number.parseInt(argv[i + 1], 10);
      i += 1;
    } else if (arg.startsWith('--days=')) {
      days = Number.parseInt(arg.slice(7), 10);
    } else if (arg === '--start' && argv[i + 1]) {
      startDate = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--start=')) {
      startDate = arg.slice(8);
    } else if (arg === '--limit' && argv[i + 1]) {
      limit = Number.parseInt(argv[i + 1], 10);
      i += 1;
    } else if (arg.startsWith('--limit=')) {
      limit = Number.parseInt(arg.slice(8), 10);
    }
  }

  if (!Number.isInteger(days) || days <= 0) {
    throw new Error(`Invalid --days value: ${days}`);
  }
  if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
    throw new Error(`Invalid --limit value: ${limit}`);
  }

  return { days, dryRun, startDate, limit, countTotal };
}

function maskSecrets(input: string, secrets: string[]): string {
  let output = input;
  for (const secret of secrets) {
    if (secret) output = output.split(secret).join('***');
  }
  return output;
}

async function main(): Promise<void> {
  loadEnvLocalOverride();
  const resolved = resolveAppsScriptEnv();
  const secrets = [resolved.appsScriptUrl, resolved.appsScriptToken];
  const args = parseCliArgs(process.argv.slice(2));

  console.log(
    `[backfill] target=${formatMaskedUrlShape(resolved.appsScriptUrl)} | token=${resolved.appsScriptToken ? '***' : '(missing)'} | days=${args.days} | dryRun=${args.dryRun}${args.limit ? ` | limit=${args.limit}` : ''}`,
  );

  const repository = new SheetsRepository();
  const fetcher = new XosoDaiPhatFetcher({
    onLog: (line) => console.log(maskSecrets(line, secrets)),
  });

  try {
    const result = await runBackfill(repository, fetcher, {
      days: args.days,
      dryRun: args.dryRun,
      startDate: args.startDate,
      maxFetchDates: args.limit,
      batchSize: 500,
      onLog: (line) => console.log(maskSecrets(line, secrets)),
    });

    console.log('\n=== BACKFILL SUMMARY ===');
    console.log(
      JSON.stringify(
        {
          window: `${result.endDate}..${result.startDate}`,
          days: result.days,
          dryRun: result.dryRun,
          totalDates: result.totalDates,
          skippedDates: result.skippedDates,
          fetchedDates: result.fetchedDates,
          remainingDates: result.remainingDates,
          fetchedRows: result.fetchedRows,
          inserted: result.inserted,
          updated: result.updated,
          failedCount: result.failedDates.length,
        },
        null,
        2,
      ),
    );

    if (result.failedDates.length > 0) {
      console.log('\n=== FAILED DATES ===');
      for (const item of result.failedDates) {
        console.log(`- ${item.date}: ${maskSecrets(item.error, secrets)}`);
      }
    } else {
      console.log('Failed dates: none');
    }

    if (args.countTotal) {
      const allRows = await repository.getAll();
      console.log(`Total stored rows from query: ${allRows.length}`);
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error(`[backfill] Fatal error: ${maskSecrets(msg, secrets)}`);
    process.exit(1);
  }
}

main();
