import { JsonRepository } from './json-repository';
import type { DrawRepository } from './repository';
import { SheetsRepository } from './sheets-repository';

let activeRepository: DrawRepository | null = null;

export function hasSheetsConfig(): boolean {
  return Boolean(
    process.env.APPS_SCRIPT_URL?.trim() &&
      process.env.APPS_SCRIPT_TOKEN?.trim(),
  );
}

export function createDrawRepository(): DrawRepository {
  return hasSheetsConfig() ? new SheetsRepository() : new JsonRepository();
}

/**
 * Returns the active DrawRepository instance.
 * Uses SheetsRepository when both APPS_SCRIPT_URL and APPS_SCRIPT_TOKEN exist,
 * otherwise falls back to JsonRepository.
 */
export function getDrawRepository(): DrawRepository {
  if (!activeRepository) {
    activeRepository = createDrawRepository();
  }
  return activeRepository;
}
