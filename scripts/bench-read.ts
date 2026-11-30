import {
  formatMaskedUrlShape,
  loadEnvLocalOverride,
  resolveAppsScriptEnv,
  SheetsRepository,
} from '../lib/db';

interface BenchApiResponse {
  ok: boolean;
  mode?: string;
  province?: string;
  rows?: number;
  durationMs?: number;
  error?: string;
}

const DEFAULT_PROVINCE = 'TP.HCM';
const DEFAULT_BASE_URL = 'http://127.0.0.1:3000';

function maskSecrets(input: string, secrets: string[]): string {
  let output = input;
  for (const secret of secrets) {
    if (secret) output = output.split(secret).join('***');
  }
  return output;
}

async function fetchBenchRoute(
  baseUrl: string,
  query: string,
): Promise<{ clientMs: number; data: BenchApiResponse }> {
  const startedAt = performance.now();
  const res = await fetch(`${baseUrl}/api/bench-cache?${query}`);
  const clientMs = Number((performance.now() - startedAt).toFixed(2));
  const data = (await res.json()) as BenchApiResponse;

  if (!res.ok || !data.ok) {
    throw new Error(
      `GET /api/bench-cache?${query} failed (HTTP ${res.status}): ${data.error ?? 'unknown error'}`,
    );
  }

  return { clientMs, data };
}

async function main(): Promise<void> {
  loadEnvLocalOverride();
  const resolved = resolveAppsScriptEnv();
  const secrets = [
    resolved.appsScriptUrl,
    resolved.appsScriptToken,
    process.env.REVALIDATE_SECRET ?? '',
  ];

  const province = process.argv[2]?.trim() || DEFAULT_PROVINCE;
  const baseUrl = (process.env.BENCH_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(
    /\/+$/,
    '',
  );

  console.log(
    `[bench-read] target=${formatMaskedUrlShape(resolved.appsScriptUrl)} | token=${resolved.appsScriptToken ? '***' : '(missing)'} | province=${province} | appServer=${baseUrl}`,
  );

  const rawRepo = new SheetsRepository();

  console.log('\n=== 1. RAW SHEETS READS (uncached SheetsRepository) ===');
  const rawProvStart = performance.now();
  const rawProvRows = await rawRepo.query({ province });
  const rawProvMs = Number((performance.now() - rawProvStart).toFixed(2));
  console.log(
    `  raw province (${province}): rows=${rawProvRows.length} | durationMs=${rawProvMs}`,
  );

  const rawAllStart = performance.now();
  const rawAllRows = await rawRepo.getAll();
  const rawAllMs = Number((performance.now() - rawAllStart).toFixed(2));
  console.log(
    `  raw all provinces (getAll): rows=${rawAllRows.length} | durationMs=${rawAllMs}`,
  );

  console.log(
    '\n=== 2. CACHED READS VIA NEXT.JS unstable_cache (/api/bench-cache) ===',
  );
  for (let i = 1; i <= 3; i += 1) {
    const { clientMs, data } = await fetchBenchRoute(
      baseUrl,
      `mode=province&province=${encodeURIComponent(province)}`,
    );
    console.log(
      `  cached province (${province}) run #${i}: rows=${data.rows} | serverMs=${data.durationMs} | clientMs=${clientMs}`,
    );
  }

  for (let i = 1; i <= 3; i += 1) {
    const { clientMs, data } = await fetchBenchRoute(baseUrl, 'mode=all');
    console.log(
      `  cached all provinces (getAll) run #${i}: rows=${data.rows} | serverMs=${data.durationMs} | clientMs=${clientMs}`,
    );
  }

  void maskSecrets;
}

main().catch((error: unknown) => {
  const resolved = resolveAppsScriptEnv();
  const secrets = [
    resolved.appsScriptUrl,
    resolved.appsScriptToken,
    process.env.REVALIDATE_SECRET ?? '',
  ];
  const msg = error instanceof Error ? error.message : String(error);
  console.error(`[bench-read] Failed: ${maskSecrets(msg, secrets)}`);
  process.exit(1);
});
