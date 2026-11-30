// scripts/verify-today.ts — Verifies getTodayStatus and loadTodayHomeResults with injected clocks
import assert from 'node:assert/strict';
import type {
  DrawEntry,
  DrawQuery,
  DrawRepository,
  LatestDateByProvince,
  PrizeCode,
  UpsertResult,
} from '../lib/db';
import { getTodayStatus, loadTodayHomeResults } from '../lib/results';

const PRIZE_SLOTS: readonly { prize: PrizeCode; positions: number; digits: number }[] = [
  { prize: 'G8', positions: 1, digits: 2 },
  { prize: 'G7', positions: 1, digits: 3 },
  { prize: 'G6', positions: 3, digits: 4 },
  { prize: 'G5', positions: 1, digits: 4 },
  { prize: 'G4', positions: 7, digits: 5 },
  { prize: 'G3', positions: 2, digits: 5 },
  { prize: 'G2', positions: 1, digits: 5 },
  { prize: 'G1', positions: 1, digits: 5 },
  { prize: 'DB', positions: 1, digits: 6 },
];

function makeProvinceDraw(date: string, province: string, seed: number): DrawEntry[] {
  const rows: DrawEntry[] = [];
  let idx = seed;
  for (const slot of PRIZE_SLOTS) {
    for (let position = 1; position <= slot.positions; position += 1) {
      idx += 1;
      const number = String(idx * 137).slice(-slot.digits).padStart(slot.digits, '0');
      rows.push({ date, province, prize: slot.prize, position, number });
    }
  }
  return rows;
}

class InMemoryGuardRepository implements DrawRepository {
  public getAllCalls = 0;
  public queryCalls: DrawQuery[] = [];

  constructor(private readonly rows: DrawEntry[]) {}

  async getAll(): Promise<DrawEntry[]> {
    this.getAllCalls += 1;
    throw new Error('getAll() must never be called by lib/results loader');
  }

  async query(filter: DrawQuery): Promise<DrawEntry[]> {
    this.queryCalls.push(filter);
    return this.rows.filter((entry) => {
      if (filter.province && entry.province !== filter.province) return false;
      if (filter.fromDate && entry.date < filter.fromDate) return false;
      if (filter.toDate && entry.date > filter.toDate) return false;
      if (filter.prize && entry.prize !== filter.prize) return false;
      return true;
    });
  }

  async getLatestDatesByProvince(): Promise<LatestDateByProvince> {
    const latest: LatestDateByProvince = {};
    for (const row of this.rows) {
      const prev = latest[row.province];
      if (!prev || row.date > prev) {
        latest[row.province] = row.date;
      }
    }
    return latest;
  }

  async upsertMany(): Promise<UpsertResult> {
    return { inserted: 0, updated: 0, total: this.rows.length };
  }
}

async function main(): Promise<void> {
  const monDate = '2026-11-30';
  const sunDate = '2026-11-29';

  const fullMondayRows: DrawEntry[] = [
    ...makeProvinceDraw(monDate, 'TP.HCM', 10),
    ...makeProvinceDraw(monDate, 'Đồng Tháp', 40),
    ...makeProvinceDraw(monDate, 'Cà Mau', 70),
  ];
  const partialMondayRows: DrawEntry[] = [
    ...makeProvinceDraw(monDate, 'TP.HCM', 10),
    ...makeProvinceDraw(monDate, 'Đồng Tháp', 40),
  ];
  const fullSundayRows: DrawEntry[] = [
    ...makeProvinceDraw(sunDate, 'Tiền Giang', 100),
    ...makeProvinceDraw(sunDate, 'Kiên Giang', 130),
    ...makeProvinceDraw(sunDate, 'Đà Lạt', 160),
  ];

  console.log('=== 1. PURE getTodayStatus(now, rows) CLOCK CHECKS ===');

  const completeClock = new Date('2026-11-30T17:00:00+07:00');
  const completeRes = getTodayStatus(completeClock, fullMondayRows);
  assert.equal(completeRes.status, 'complete');
  assert.equal(completeRes.storedProvinces.length, 3);
  assert.equal(completeRes.missingProvinces.length, 0);
  console.log(
    `  [complete] clock=${completeRes.clockHcm} -> status=${completeRes.status} | stored=${completeRes.storedProvinces.length}/${completeRes.expectedProvinces.length}`,
  );

  const notYetClock = new Date('2026-11-30T16:14:00+07:00');
  const notYetRes = getTodayStatus(notYetClock, []);
  assert.equal(notYetRes.status, 'not-yet');
  assert.equal(notYetRes.missingProvinces.length, 3);
  console.log(
    `  [not-yet]  clock=${notYetRes.clockHcm} -> status=${notYetRes.status} | missing=${notYetRes.missingProvinces.join(', ')}`,
  );

  const pendingBoundaryClock = new Date('2026-11-30T16:15:00+07:00');
  const pendingEmptyRes = getTodayStatus(pendingBoundaryClock, []);
  assert.equal(pendingEmptyRes.status, 'pending');
  console.log(
    `  [pending]  clock=${pendingEmptyRes.clockHcm} -> status=${pendingEmptyRes.status} | stored=0/3`,
  );

  const pendingPartialClock = new Date('2026-11-30T16:30:00+07:00');
  const pendingPartialRes = getTodayStatus(pendingPartialClock, partialMondayRows);
  assert.equal(pendingPartialRes.status, 'pending');
  assert.deepEqual(pendingPartialRes.missingProvinces, ['Cà Mau']);
  console.log(
    `  [pending]  clock=${pendingPartialRes.clockHcm} -> status=${pendingPartialRes.status} | stored=2/3 | missing=${pendingPartialRes.missingProvinces.join(', ')}`,
  );

  console.log('\n=== 2. loadTodayHomeResults LOADER CHECKS (NEVER getAll) ===');

  const completeRepo = new InMemoryGuardRepository([
    ...fullSundayRows,
    ...fullMondayRows,
  ]);
  const homeComplete = await loadTodayHomeResults(completeClock, completeRepo);
  assert.equal(homeComplete.statusInfo.status, 'complete');
  assert.equal(homeComplete.fallbackDraw, null);
  assert.equal(completeRepo.getAllCalls, 0);
  console.log(
    `  [loader complete] status=${homeComplete.statusInfo.status} | todayRows=${homeComplete.todayRows.length} | fallback=none | getAllCalls=${completeRepo.getAllCalls}`,
  );

  const notYetRepo = new InMemoryGuardRepository([...fullSundayRows]);
  const homeNotYet = await loadTodayHomeResults(notYetClock, notYetRepo);
  assert.equal(homeNotYet.statusInfo.status, 'not-yet');
  assert.equal(homeNotYet.fallbackDraw?.date, sunDate);
  assert.equal(homeNotYet.fallbackDraw?.rows.length, 54);
  assert.equal(notYetRepo.getAllCalls, 0);
  console.log(
    `  [loader not-yet]  status=${homeNotYet.statusInfo.status} | todayRows=${homeNotYet.todayRows.length} | fallback=${homeNotYet.fallbackDraw?.date} (${homeNotYet.fallbackDraw?.rows.length} rows) | getAllCalls=${notYetRepo.getAllCalls}`,
  );

  const pendingRepo = new InMemoryGuardRepository([
    ...fullSundayRows,
    ...partialMondayRows,
  ]);
  const homePending = await loadTodayHomeResults(pendingPartialClock, pendingRepo);
  assert.equal(homePending.statusInfo.status, 'pending');
  assert.equal(homePending.fallbackDraw?.date, sunDate);
  assert.equal(pendingRepo.getAllCalls, 0);
  console.log(
    `  [loader pending]  status=${homePending.statusInfo.status} | todayRows=${homePending.todayRows.length} | fallback=${homePending.fallbackDraw?.date} (${homePending.fallbackDraw?.rows.length} rows) | getAllCalls=${pendingRepo.getAllCalls}`,
  );

  console.log('\n[verify-today] ALL ASSERTIONS PASSED.');
}

main().catch((error: unknown) => {
  console.error('[verify-today] FAILED:', error);
  process.exit(1);
});
