import type { PrizeCode } from '@/lib/db';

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
