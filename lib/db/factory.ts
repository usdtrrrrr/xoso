import { CachedDrawRepository } from './cached-repository';
import { resolveAppsScriptEnv } from './env';
import { JsonRepository } from './json-repository';
import type { DrawRepository } from './repository';
import { SheetsRepository } from './sheets-repository';

let rawRepository: DrawRepository | null = null;
let cachedRepository: CachedDrawRepository | null = null;

export function hasSheetsConfig(): boolean {
  const { appsScriptUrl, appsScriptToken } = resolveAppsScriptEnv();
  return Boolean(appsScriptUrl && appsScriptToken);
}

export function createDrawRepository(): DrawRepository {
  return hasSheetsConfig() ? new SheetsRepository() : new JsonRepository();
}

/**
 * Returns the uncached singleton DrawRepository (SheetsRepository when configured,
 * otherwise JsonRepository). Intended for CLI scripts and write/sync jobs.
 */
export function getRawDrawRepository(): DrawRepository {
  if (!rawRepository) {
    rawRepository = createDrawRepository();
  }
  return rawRepository;
}

/**
 * Returns the Next.js unstable_cache-backed DrawRepository for app pages and routes.
 */
export function getCachedDrawRepository(): CachedDrawRepository {
  if (!cachedRepository) {
    cachedRepository = new CachedDrawRepository(getRawDrawRepository());
  }
  return cachedRepository;
}

/**
 * Default repository accessor for Next.js application code (uses read cache).
 */
export function getDrawRepository(): DrawRepository {
  return getCachedDrawRepository();
}
