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

interface AppsScriptBaseResponse {
  ok: boolean;
  error?: string;
}

interface UpsertResponse extends AppsScriptBaseResponse {
  inserted?: number;
  updated?: number;
  total?: number;
}

interface LatestResponse extends AppsScriptBaseResponse {
  latest?: LatestDateByProvince;
  data?: LatestDateByProvince;
}

interface QueryResponse extends AppsScriptBaseResponse {
  rows?: DrawEntry[];
  data?: DrawEntry[];
}

type AppsScriptAction = 'upsert' | 'latest' | 'query';

const UPSERT_BATCH_SIZE = 500;

/**
 * DrawRepository implementation backed by a Google Apps Script web app.
 * Sends POST JSON requests (following redirects) with the auth token in the body.
 */
export class SheetsRepository implements DrawRepository {
  private readonly config: SheetsRepositoryConfig;

  constructor(config?: Partial<SheetsRepositoryConfig>) {
    this.config = {
      appsScriptUrl:
        config?.appsScriptUrl ?? process.env.APPS_SCRIPT_URL?.trim() ?? '',
      appsScriptToken:
        config?.appsScriptToken ?? process.env.APPS_SCRIPT_TOKEN?.trim() ?? '',
    };
  }

  private assertConfigured(): void {
    if (!this.config.appsScriptUrl || !this.config.appsScriptToken) {
      throw new Error(
        'SheetsRepository requires APPS_SCRIPT_URL and APPS_SCRIPT_TOKEN.',
      );
    }
  }

  private async post<TResponse extends AppsScriptBaseResponse>(
    action: AppsScriptAction,
    payload: Record<string, unknown> = {},
  ): Promise<TResponse> {
    this.assertConfigured();

    const response = await fetch(this.config.appsScriptUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action,
        token: this.config.appsScriptToken,
        ...payload,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(
        `Apps Script ${action} failed with HTTP ${response.status}${detail ? `: ${detail}` : ''}`,
      );
    }

    const parsed = (await response.json()) as TResponse;
    if (!parsed || parsed.ok === false) {
      throw new Error(
        parsed?.error ?? `Apps Script ${action} returned ok=false.`,
      );
    }

    return parsed;
  }

  async getAll(): Promise<DrawEntry[]> {
    return this.query({});
  }

  async query(filter: DrawQuery): Promise<DrawEntry[]> {
    const payload: Record<string, unknown> = {};
    if (filter.province) payload.province = filter.province;
    if (filter.fromDate) payload.from = filter.fromDate;
    if (filter.toDate) payload.to = filter.toDate;

    const response = await this.post<QueryResponse>('query', payload);
    const rows = response.rows ?? response.data ?? [];

    if (filter.prize) {
      return rows.filter((entry) => entry.prize === filter.prize);
    }

    return rows;
  }

  async getLatestDatesByProvince(): Promise<LatestDateByProvince> {
    const response = await this.post<LatestResponse>('latest');
    return response.latest ?? response.data ?? {};
  }

  async upsertMany(entries: DrawEntry[]): Promise<UpsertResult> {
    this.assertConfigured();

    if (entries.length === 0) {
      return { inserted: 0, updated: 0, total: 0 };
    }

    let inserted = 0;
    let updated = 0;
    let total = 0;

    for (let offset = 0; offset < entries.length; offset += UPSERT_BATCH_SIZE) {
      const batch = entries.slice(offset, offset + UPSERT_BATCH_SIZE);
      const response = await this.post<UpsertResponse>('upsert', {
        rows: batch,
      });

      inserted += response.inserted ?? 0;
      updated += response.updated ?? 0;
      if (typeof response.total === 'number') {
        total = response.total;
      }
    }

    return {
      inserted,
      updated,
      total: total || inserted + updated,
    };
  }
}
