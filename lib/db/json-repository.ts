import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { DrawRepository } from './repository';
import {
  buildDrawKey,
  type DrawEntry,
  type DrawQuery,
  type LatestDateByProvince,
  type UpsertResult,
} from './types';

const DEFAULT_DATA_FILE = path.join(process.cwd(), 'data', 'draws.json');

export class JsonRepository implements DrawRepository {
  private readonly filePath: string;

  constructor(filePath: string = DEFAULT_DATA_FILE) {
    this.filePath = filePath;
  }

  async getAll(): Promise<DrawEntry[]> {
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as DrawEntry[]) : [];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  async query(filter: DrawQuery): Promise<DrawEntry[]> {
    const entries = await this.getAll();
    return entries.filter((entry) => {
      if (filter.province && entry.province !== filter.province) return false;
      if (filter.prize && entry.prize !== filter.prize) return false;
      if (filter.fromDate && entry.date < filter.fromDate) return false;
      if (filter.toDate && entry.date > filter.toDate) return false;
      return true;
    });
  }

  async getLatestDatesByProvince(): Promise<LatestDateByProvince> {
    const entries = await this.getAll();
    const latest: LatestDateByProvince = {};

    for (const entry of entries) {
      const current = latest[entry.province];
      if (!current || entry.date > current) {
        latest[entry.province] = entry.date;
      }
    }

    return latest;
  }

  async upsertMany(entries: DrawEntry[]): Promise<UpsertResult> {
    const existing = await this.getAll();
    const index = new Map<string, DrawEntry>();

    for (const item of existing) {
      index.set(buildDrawKey(item), item);
    }

    let inserted = 0;
    let updated = 0;

    for (const entry of entries) {
      const key = buildDrawKey(entry);
      if (index.has(key)) {
        updated += 1;
      } else {
        inserted += 1;
      }
      index.set(key, entry);
    }

    const merged = Array.from(index.values()).sort((a, b) =>
      buildDrawKey(a).localeCompare(buildDrawKey(b)),
    );

    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(
      this.filePath,
      `${JSON.stringify(merged, null, 2)}\n`,
      'utf-8',
    );

    return { inserted, updated, total: merged.length };
  }
}
