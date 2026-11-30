import {
  XSMN_WEEKDAY_LINEUP,
  type WeekdayIndex,
} from '@/lib/scraper/schedule';

export interface ProvinceInfo {
  name: string;
  slug: string;
  weekdays: WeekdayIndex[];
  weekdayLabels: string[];
}

export interface WeekdayGroup {
  weekday: WeekdayIndex;
  label: string;
  shortLabel: string;
  provinces: ProvinceInfo[];
}

const WEEKDAY_DISPLAY_ORDER: readonly WeekdayIndex[] = [1, 2, 3, 4, 5, 6, 0];

const WEEKDAY_LABELS_VI: Readonly<
  Record<WeekdayIndex, { label: string; shortLabel: string }>
> = {
  1: { label: 'Thứ Hai', shortLabel: 'T2' },
  2: { label: 'Thứ Ba', shortLabel: 'T3' },
  3: { label: 'Thứ Tư', shortLabel: 'T4' },
  4: { label: 'Thứ Năm', shortLabel: 'T5' },
  5: { label: 'Thứ Sáu', shortLabel: 'T6' },
  6: { label: 'Thứ Bảy', shortLabel: 'T7' },
  0: { label: 'Chủ Nhật', shortLabel: 'CN' },
};

export function toProvinceSlug(name: string): string {
  return name
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildProvinceCatalog(): {
  bySlug: Map<string, ProvinceInfo>;
  groups: WeekdayGroup[];
} {
  const byName = new Map<string, ProvinceInfo>();

  for (const weekday of WEEKDAY_DISPLAY_ORDER) {
    for (const name of XSMN_WEEKDAY_LINEUP[weekday]) {
      let info = byName.get(name);
      if (!info) {
        info = {
          name,
          slug: toProvinceSlug(name),
          weekdays: [],
          weekdayLabels: [],
        };
        byName.set(name, info);
      }
      info.weekdays.push(weekday);
      info.weekdayLabels.push(WEEKDAY_LABELS_VI[weekday].label);
    }
  }

  const bySlug = new Map<string, ProvinceInfo>();
  for (const info of byName.values()) {
    bySlug.set(info.slug, info);
  }

  const groups: WeekdayGroup[] = WEEKDAY_DISPLAY_ORDER.map((weekday) => ({
    weekday,
    label: WEEKDAY_LABELS_VI[weekday].label,
    shortLabel: WEEKDAY_LABELS_VI[weekday].shortLabel,
    provinces: XSMN_WEEKDAY_LINEUP[weekday].map((name) => {
      const info = byName.get(name);
      if (!info) {
        throw new Error(`Missing province catalog entry for "${name}"`);
      }
      return info;
    }),
  }));

  return { bySlug, groups };
}

const CATALOG = buildProvinceCatalog();

export function getWeekdayGroups(): readonly WeekdayGroup[] {
  return CATALOG.groups;
}

export function getAllProvinces(): ProvinceInfo[] {
  return Array.from(CATALOG.bySlug.values());
}

export function getProvinceBySlug(slug: string): ProvinceInfo | null {
  return CATALOG.bySlug.get(slug.trim().toLowerCase()) ?? null;
}
