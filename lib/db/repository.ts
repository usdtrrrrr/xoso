import type {
  DrawEntry,
  DrawQuery,
  LatestDateByProvince,
  UpsertResult,
} from './types';

export interface DrawRepository {
  getAll(): Promise<DrawEntry[]>;
  query(filter: DrawQuery): Promise<DrawEntry[]>;
  getLatestDatesByProvince(): Promise<LatestDateByProvince>;
  upsertMany(entries: DrawEntry[]): Promise<UpsertResult>;
}
