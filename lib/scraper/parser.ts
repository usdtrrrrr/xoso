import * as cheerio from 'cheerio';
import type { DrawEntry, PrizeCode } from '@/lib/db';

const BASE_URL = 'https://xosodaiphat.com';

const PRIZE_LABEL_MAP: Record<string, PrizeCode> = {
  G8: 'G8',
  G7: 'G7',
  G6: 'G6',
  G5: 'G5',
  G4: 'G4',
  G3: 'G3',
  G2: 'G2',
  G1: 'G1',
  DB: 'DB',
  GDB: 'DB',
};

export function formatXosoDaiPhatUrl(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    throw new Error(`Invalid ISO date "${isoDate}". Expected YYYY-MM-DD.`);
  }
  const [, year, month, day] = match;
  return `${BASE_URL}/xsmn-${day}-${month}-${year}.html`;
}

export function normalizeProvinceName(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (/^tp\.?\s*hcm$/i.test(cleaned)) {
    return 'TP.HCM';
  }
  return cleaned;
}

export function normalizeProvinceKey(raw: string): string {
  return normalizeProvinceName(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
}

export function parsePrizeCode(rawLabel: string): PrizeCode | null {
  const normalized = rawLabel
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'D')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase();

  return PRIZE_LABEL_MAP[normalized] ?? null;
}

/**
 * Extracts unique ISO draw dates (YYYY-MM-DD) from xosodaiphat.com XSMN links,
 * sorted descending (newest first).
 */
export function extractLatestDrawDates(
  indexHtml: string,
  limit = 10,
): string[] {
  const $ = cheerio.load(indexHtml);
  const dates = new Set<string>();

  $('a[href]').each((_, element) => {
    const href = $(element).attr('href') ?? '';
    const match = /\/xsmn-(\d{2})-(\d{2})-(\d{4})\.html$/i.exec(href.trim());
    if (!match) return;
    const [, day, month, year] = match;
    dates.add(`${year}-${month}-${day}`);
  });

  return Array.from(dates)
    .sort((a, b) => b.localeCompare(a))
    .slice(0, limit);
}

/**
 * Parses the primary XSMN result table from a xosodaiphat.com per-date HTML page
 * into normalized DrawEntry rows (G8 through DB, 18 numbers per province).
 */
export function parseXsmnHtml(html: string, isoDate: string): DrawEntry[] {
  const $ = cheerio.load(html);
  const table = $('table.table-xsmn').first();
  if (table.length === 0) {
    return [];
  }

  const provinces: string[] = [];
  table.find('thead tr').first().find('th').each((index, cell) => {
    if (index === 0) return;
    const name = normalizeProvinceName($(cell).text());
    if (name) {
      provinces.push(name);
    }
  });

  if (provinces.length === 0) {
    return [];
  }

  const entries: DrawEntry[] = [];

  table.find('tbody tr').each((_, row) => {
    const cells = $(row).find('td');
    if (cells.length < 2) return;

    const prize = parsePrizeCode($(cells[0]).text());
    if (!prize) return;

    provinces.forEach((province, provinceIndex) => {
      const cell = cells[provinceIndex + 1];
      if (!cell) return;

      const leafSpans = $(cell)
        .find('span')
        .filter((__, el) => $(el).find('span').length === 0);

      const rawTokens =
        leafSpans.length > 0
          ? leafSpans.map((__, el) => $(el).text().trim()).get()
          : $(cell).text().trim().split(/\s+/);

      const numbers = rawTokens.filter((token) => /^\d+$/.test(token));

      numbers.forEach((number, idx) => {
        entries.push({
          date: isoDate,
          province,
          prize,
          position: idx + 1,
          number,
        });
      });
    });
  });

  return entries;
}
