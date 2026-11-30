import fs from 'node:fs';
import path from 'node:path';

export interface ResolvedAppsScriptEnv {
  appsScriptUrl: string;
  appsScriptToken: string;
  hasEnvLocal: boolean;
  urlSource: '.env.local' | 'process.env' | 'missing';
  tokenSource: '.env.local' | 'process.env' | 'missing';
}

const STRUCTURAL_PATH_SEGMENTS = new Set([
  'macros',
  's',
  'exec',
  'dev',
  'library',
  'd',
  'a',
  'u',
  'echo',
]);

export function parseEnvFile(content: string): Record<string, string> {
  const parsed: Record<string, string> = {};

  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const line = trimmed.startsWith('export ')
      ? trimmed.slice(7).trim()
      : trimmed;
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

    parsed[key] = value;
  }

  return parsed;
}

export function readEnvLocal(cwd: string = process.cwd()): {
  exists: boolean;
  values: Record<string, string>;
} {
  const envPath = path.join(cwd, '.env.local');
  if (!fs.existsSync(envPath)) {
    return { exists: false, values: {} };
  }

  const content = fs.readFileSync(envPath, 'utf-8');
  return { exists: true, values: parseEnvFile(content) };
}

/**
 * Loads .env.local into process.env, allowing .env.local to override process.env.
 */
export function loadEnvLocalOverride(cwd: string = process.cwd()): boolean {
  const { exists, values } = readEnvLocal(cwd);
  if (!exists) return false;

  for (const [key, value] of Object.entries(values)) {
    if (value !== '') {
      process.env[key] = value;
    }
  }

  return true;
}

/**
 * Resolves APPS_SCRIPT_URL and APPS_SCRIPT_TOKEN with .env.local overriding process.env.
 */
export function resolveAppsScriptEnv(
  cwd: string = process.cwd(),
): ResolvedAppsScriptEnv {
  const { exists, values } = readEnvLocal(cwd);

  const localUrl = values.APPS_SCRIPT_URL?.trim() ?? '';
  const envUrl = process.env.APPS_SCRIPT_URL?.trim() ?? '';
  const appsScriptUrl = localUrl || envUrl;
  const urlSource = localUrl
    ? '.env.local'
    : envUrl
      ? 'process.env'
      : 'missing';

  const localToken = values.APPS_SCRIPT_TOKEN?.trim() ?? '';
  const envToken = process.env.APPS_SCRIPT_TOKEN?.trim() ?? '';
  const appsScriptToken = localToken || envToken;
  const tokenSource = localToken
    ? '.env.local'
    : envToken
      ? 'process.env'
      : 'missing';

  return {
    appsScriptUrl,
    appsScriptToken,
    hasEnvLocal: exists,
    urlSource,
    tokenSource,
  };
}

/**
 * Returns host plus structural path segment names only (e.g. script.google.com/macros/s/STAR/exec).
 * Never exposes the real script ID, deployment ID, query string, or token.
 */
export function formatMaskedUrlShape(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '(missing)';

  try {
    const parsed = new URL(trimmed);
    const segments = parsed.pathname
      .split('/')
      .filter(Boolean)
      .map((segment) =>
        STRUCTURAL_PATH_SEGMENTS.has(segment) ? segment : '***',
      );
    return segments.length > 0
      ? `${parsed.host}/${segments.join('/')}`
      : parsed.host;
  } catch {
    return '(invalid-url)';
  }
}

export function validateAppsScriptUrl(rawUrl: string): void {
  let pathname = '';
  try {
    pathname = new URL(rawUrl).pathname;
  } catch {
    throw new Error('APPS_SCRIPT_URL is not a valid URL.');
  }

  if (pathname.includes('/macros/library/')) {
    throw new Error(
      'APPS_SCRIPT_URL is a Google Apps Script Library URL (/macros/library/...). Deploy as a Web App (Execute as: Me, Who has access: Anyone) and use the /macros/s/.../exec URL.',
    );
  }

  if (pathname.endsWith('/dev')) {
    throw new Error(
      'APPS_SCRIPT_URL points to a test /dev endpoint. Use the published /macros/s/.../exec Web App URL.',
    );
  }
}
