import type { DrawRepository } from './repository';
import type {
  DrawEntry,
  DrawQuery,
  LatestDateByProvince,
  UpsertResult,
} from './types';

export type AppsScriptAction = 'upsert' | 'latest' | 'query';

export interface SheetsRepositoryConfig {
  appsScriptUrl: string;
  appsScriptToken: string;
  onRawResponse?: (action: AppsScriptAction, rawJson: unknown) => void;
}

interface AppsScriptBaseResponse {
  ok: boolean;
  error?: string;
}

interface UpsertResponse extends AppsScriptBaseResponse {
  inserted?: number;
  added?: number;
  updated?: number;
  total?: number;
}

interface LatestResponse extends AppsScriptBaseResponse {
  latest?: LatestDateByProvince;
  dates?: LatestDateByProvince;
  data?: LatestDateByProvince;
}

interface QueryResponse extends AppsScriptBaseResponse {
  rows?: DrawEntry[];
  data?: DrawEntry[];
}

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
      onRawResponse: config?.onRawResponse,
    };
  }

  private assertConfigured(): void {
    if (!this.config.appsScriptUrl || !this.config.appsScriptToken) {
      throw new Error(
        'SheetsRepository requires APPS_SCRIPT_URL and APPS_SCRIPT_TOKEN.',
      );
    }

    let pathname = '';
    try {
      pathname = new URL(this.config.appsScriptUrl).pathname;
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

    const rawText = await response.text();

    if (!response.ok) {
      const hint =
        response.status === 401 || response.status === 403
          ? ' (verify the Web App is deployed with "Who has access: Anyone" and uses the /exec URL)'
          : '';
      throw new Error(
        `Apps Script ${action} failed with HTTP ${response.status}${hint}${rawText ? `: ${rawText.slice(0, 300)}` : ''}`,
      );
    }

    let parsed: TResponse;
    try {
      parsed = JSON.parse(rawText) as TResponse;
    } catch {
      throw new Error(
        `Apps Script ${action} returned non-JSON response (HTTP ${response.status}): ${rawText.slice(0, 300)}`,
      );
    }

    this.config.onRawResponse?.(action, parsed);

    if (!parsed || parsed.ok !== true) {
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
    return response.latest ?? response.dates ?? response.data ?? {};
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

      inserted += response.inserted ?? response.added ?? 0;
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
