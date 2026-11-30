import type { DrawEntry } from '@/lib/db';
import {
  extractLatestDrawDates,
  formatXosoDaiPhatUrl,
  normalizeProvinceKey,
  parseXsmnHtml,
} from './parser';
import type { DrawSourceFetcher } from './types';

const INDEX_URL = 'https://xosodaiphat.com/xsmn-xo-so-mien-nam.html';
const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const DEFAULT_DELAY_MS = 1000;
const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_BACKOFF_BASE_MS = 500;

export interface XosoDaiPhatFetcherOptions {
  userAgent?: string;
  delayMs?: number;
  maxRetries?: number;
  backoffBaseMs?: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Live DrawSourceFetcher for XSMN results from xosodaiphat.com.
 * Enforces browser-like User-Agent, 1s minimum delay between requests,
 * 3 retries with exponential backoff, and per-date in-memory caching.
 */
export class XosoDaiPhatFetcher implements DrawSourceFetcher {
  private readonly userAgent: string;
  private readonly delayMs: number;
  private readonly maxRetries: number;
  private readonly backoffBaseMs: number;
  private readonly dateCache = new Map<string, DrawEntry[]>();
  private lastRequestAt = 0;

  constructor(options: XosoDaiPhatFetcherOptions = {}) {
    this.userAgent = options.userAgent ?? DEFAULT_USER_AGENT;
    this.delayMs = options.delayMs ?? DEFAULT_DELAY_MS;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
    this.backoffBaseMs = options.backoffBaseMs ?? DEFAULT_BACKOFF_BASE_MS;
  }

  private async enforceRateLimit(): Promise<void> {
    if (this.lastRequestAt === 0 || this.delayMs <= 0) return;
    const elapsed = Date.now() - this.lastRequestAt;
    if (elapsed < this.delayMs) {
      await sleep(this.delayMs - elapsed);
    }
  }

  async fetchHtml(url: string): Promise<string> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= this.maxRetries; attempt += 1) {
      try {
        await this.enforceRateLimit();
        this.lastRequestAt = Date.now();

        const response = await fetch(url, {
          headers: {
            'User-Agent': this.userAgent,
            Accept:
              'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
          },
        });

        if (response.status === 404) {
          return '';
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status} fetching ${url}`);
        }

        return await response.text();
      } catch (error) {
        lastError = error;
        if (attempt < this.maxRetries) {
          const backoffMs = this.backoffBaseMs * 2 ** (attempt - 1);
          await sleep(backoffMs);
        }
      }
    }

    const detail =
      lastError instanceof Error ? lastError.message : String(lastError);
    throw new Error(
      `Failed to fetch ${url} after ${this.maxRetries} attempts: ${detail}`,
    );
  }

  async fetchDateHtml(date: string): Promise<string> {
    return this.fetchHtml(formatXosoDaiPhatUrl(date));
  }

  async fetchLatestDrawDates(limit = 5): Promise<string[]> {
    const html = await this.fetchHtml(INDEX_URL);
    return extractLatestDrawDates(html, limit);
  }

  async fetchByDate(date: string): Promise<DrawEntry[]> {
    const cached = this.dateCache.get(date);
    if (cached) {
      return cached;
    }

    const html = await this.fetchDateHtml(date);
    const entries = html ? parseXsmnHtml(html, date) : [];
    this.dateCache.set(date, entries);
    return entries;
  }

  async fetchByProvinceAndDate(
    province: string,
    date: string,
  ): Promise<DrawEntry[]> {
    const allForDate = await this.fetchByDate(date);
    const targetKey = normalizeProvinceKey(province);
    return allForDate.filter(
      (entry) => normalizeProvinceKey(entry.province) === targetKey,
    );
  }
}

/**
 * Structural placeholder fetcher retained for tests and offline dry runs.
 */
export class StubDrawSourceFetcher implements DrawSourceFetcher {
  async fetchByProvinceAndDate(
    _province: string,
    _date: string,
  ): Promise<DrawEntry[]> {
    void _province;
    void _date;
    return [];
  }
}
