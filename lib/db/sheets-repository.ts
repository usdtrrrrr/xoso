import type { DrawRepository } from './repository';
import type {
  DrawEntry,
  DrawQuery,
  LatestDateByProvince,
  UpsertResult,
} from './types';

export interface SheetsRepositoryConfig {
  appsScriptUrl: string;
  appsScriptToken: string;
}

/**
 * Stub DrawRepository implementation targeting a Google Apps Script web app.
 * Configured via APPS_SCRIPT_URL and APPS_SCRIPT_TOKEN environment variables.
 */
export class SheetsRepository implements DrawRepository {
  private readonly config: SheetsRepositoryConfig;

  constructor(config?: Partial<SheetsRepositoryConfig>) {
    this.config = {
      appsScriptUrl: config?.appsScriptUrl ?? process.env.APPS_SCRIPT_URL ?? '',
      appsScriptToken:
        config?.appsScriptToken ?? process.env.APPS_SCRIPT_TOKEN ?? '',
    };
  }

  private assertConfigured(): void {
    if (!this.config.appsScriptUrl || !this.config.appsScriptToken) {
      throw new Error(
        'SheetsRepository requires APPS_SCRIPT_URL and APPS_SCRIPT_TOKEN.',
      );
    }
  }

  async getAll(): Promise<DrawEntry[]> {
    this.assertConfigured();
    throw new Error('SheetsRepository.getAll is not implemented yet.');
  }

  async query(_filter: DrawQuery): Promise<DrawEntry[]> {
    void _filter;
    this.assertConfigured();
    throw new Error('SheetsRepository.query is not implemented yet.');
  }

  async getLatestDatesByProvince(): Promise<LatestDateByProvince> {
    this.assertConfigured();
    throw new Error(
      'SheetsRepository.getLatestDatesByProvince is not implemented yet.',
    );
  }

  async upsertMany(_entries: DrawEntry[]): Promise<UpsertResult> {
    void _entries;
    this.assertConfigured();
    throw new Error('SheetsRepository.upsertMany is not implemented yet.');
  }
}
