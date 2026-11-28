import { JsonRepository } from './json-repository';
import type { DrawRepository } from './repository';

let activeRepository: DrawRepository | null = null;

/**
 * Returns the active DrawRepository instance.
 * JsonRepository is active by default for the initial scaffold.
 */
export function getDrawRepository(): DrawRepository {
  if (!activeRepository) {
    activeRepository = new JsonRepository();
  }
  return activeRepository;
}
