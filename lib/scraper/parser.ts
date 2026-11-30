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

export interface ParsedXsmnPage {
  displayedDate: string | null;
  provinces: string[];
  entries: DrawEntry[];
}

function parseDmyToIso(text: string): string | null {
  const match = /(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(text);
  if (!match) return null;
  const day = match[1].padStart(2, '0');
  const month = match[2].padStart(2, '0');
  const year = match[3];
  const dayNum = Number.parseInt(day, 10);
  const monthNum = Number.parseInt(month, 10);
  if (monthNum < 1 || monthNum > 12 || dayNum < 1 || dayNum > 31) {
    return null;
  }
  return `${year}-${month}-${day}`;
}

/**
 * Extracts the displayed draw date (YYYY-MM-DD) associated with the primary
 * XSMN result block on a xosodaiphat.com page.
 */
export function extractDisplayedDrawDate(html: string): string | null {
  const $ = cheerio.load(html);
  const table = $('table.table-xsmn').first();
  const candidates: string[] = [];

  if (table.length > 0) {
    const parent = table.parent();
    candidates.push(parent.prevAll('.list-link').first().text());
    candidates.push(parent.prevAll('.block-main-heading').first().text());
  }

  candidates.push($('h2.class-title-list-link').first().text());
  candidates.push($('h1').first().text());
  candidates.push($('title').first().text());

  for (const candidate of candidates) {
    const parsed = parseDmyToIso(candidate);
    if (parsed) return parsed;
  }

  return null;
}

/**
 * Parses the primary XSMN result block (displayed draw date, province headers,
 * and normalized DrawEntry rows G8 through DB).
 */
export function parseXsmnPage(html: string, isoDate: string): ParsedXsmnPage {
  const displayedDate = extractDisplayedDrawDate(html);
  const $ = cheerio.load(html);
  const table = $('table.table-xsmn').first();
  if (table.length === 0) {
    return { displayedDate, provinces: [], entries: [] };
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
    return { displayedDate, provinces: [], entries: [] };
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

  return { displayedDate, provinces, entries };
}

/**
 * Parses the primary XSMN result table from a xosodaiphat.com per-date HTML page
 * into normalized DrawEntry rows (G8 through DB, 18 numbers per province).
 */
export function parseXsmnHtml(html: string, isoDate: string): DrawEntry[] {
  return parseXsmnPage(html, isoDate).entries;
}
