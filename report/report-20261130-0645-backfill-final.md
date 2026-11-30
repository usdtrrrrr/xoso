# XSMN Stats — Backfill Final Report (Resumable Chunks)

- **Started (UTC)**: `2026-11-30 06:45`
- **Report File**: `report/report-20261130-0645-backfill-final.md`
- **Target**: `APPS_SCRIPT_URL=script.google.com/macros/s/***/exec`, `APPS_SCRIPT_TOKEN=***`
- **Chunk Strategy**: `--days 730 --limit 60`, max 4 chunks per run (or stop when `remainingDates === 0`), logged to `logs/backfill-N.log`

## Pre-Run Baseline (Per-Province Tab Counts Before This Session)

- Verified `npx tsx scripts/check-sheets.ts` passed (`EXIT=0`, 21 province tabs present in `latest`).
- Previous baseline before Chunk 2: `tabs=21 | province-dates=494 | rows=8892` (Chunk 2 may have added additional rows before timeout).

## Chunk Runs

### Chunk 1 (`logs/backfill-1.log`, `--days 730 --limit 60`)

```text
[backfill] target=script.google.com/macros/s/***/exec | token=*** | days=730 | dryRun=false | limit=60
[backfill] Loaded 17371 existing row(s) across 307 date(s).
...
[359/730] 2025-12-06 FETCHED rows=72 provinces=4 (buffered=452)
[360/730] 2025-12-05 FETCHED rows=54 provinces=3 (buffered=506)
[backfill] UPSERT batch=500 -> inserted=500, updated=0
[361/730] 2025-12-04 FETCHED rows=54 provinces=3 (buffered=60)
[362/730] 2025-12-03 FETCHED rows=54 provinces=3 (buffered=114)
[363/730] 2025-12-02 FETCHED rows=54 provinces=3 (buffered=168)
[364/730] 2025-12-01 FETCHED rows=54 provinces=3 (buffered=222)
[365/730] 2025-11-30 FETCHED rows=54 provinces=3 (buffered=276)
[366/730] 2025-11-29 FETCHED rows=72 provinces=4 (buffered=348)
[367/730] 2025-11-28 FETCHED rows=54 provinces=3 (buffered=402)
[backfill] UPSERT batch=402 -> inserted=402, updated=0

=== BACKFILL SUMMARY ===
{
  "window": "2024-11-30..2026-11-29",
  "days": 730,
  "dryRun": false,
  "totalDates": 730,
  "skippedDates": 307,
  "fetchedDates": 60,
  "remainingDates": 363,
  "fetchedRows": 3402,
  "inserted": 3402,
  "updated": 0,
  "failedCount": 0
}
Failed dates: none

EXIT=0
```

### Chunk 2 (`logs/backfill-2.log`, `--days 730 --limit 60`)

```text
[421/730] 2025-10-05 FETCHED rows=54 provinces=3 (buffered=542)
[backfill] UPSERT batch=500 -> inserted=500, updated=0
[422/730] 2025-10-04 FETCHED rows=72 provinces=4 (buffered=114)
[423/730] 2025-10-03 FETCHED rows=54 provinces=3 (buffered=168)
[424/730] 2025-10-02 FETCHED rows=54 provinces=3 (buffered=222)
[425/730] 2025-10-01 FETCHED rows=54 provinces=3 (buffered=276)
[426/730] 2025-09-30 FETCHED rows=54 provinces=3 (buffered=330)
[427/730] 2025-09-29 FETCHED rows=54 provinces=3 (buffered=384)
[backfill] UPSERT batch=384 -> inserted=384, updated=0

=== BACKFILL SUMMARY ===
{
  "window": "2024-11-30..2026-11-29",
  "days": 730,
  "dryRun": false,
  "totalDates": 730,
  "skippedDates": 367,
  "fetchedDates": 60,
  "remainingDates": 303,
  "fetchedRows": 3384,
  "inserted": 3384,
  "updated": 0,
  "failedCount": 0
}
Failed dates: none

EXIT=0
```

### Chunk 3 (`logs/backfill-3.log`, `--days 730 --limit 60`)

```text
[480/730] 2025-08-07 FETCHED rows=54 provinces=3 (buffered=506)
[backfill] UPSERT batch=500 -> inserted=500, updated=0
[481/730] 2025-08-06 FETCHED rows=54 provinces=3 (buffered=60)
[482/730] 2025-08-05 FETCHED rows=54 provinces=3 (buffered=114)
[483/730] 2025-08-04 FETCHED rows=54 provinces=3 (buffered=168)
[484/730] 2025-08-03 FETCHED rows=54 provinces=3 (buffered=222)
[485/730] 2025-08-02 FETCHED rows=72 provinces=4 (buffered=294)
[486/730] 2025-08-01 FETCHED rows=54 provinces=3 (buffered=348)
[487/730] 2025-07-31 FETCHED rows=54 provinces=3 (buffered=402)
[backfill] UPSERT batch=402 -> inserted=402, updated=0

=== BACKFILL SUMMARY ===
{
  "window": "2024-11-30..2026-11-29",
  "days": 730,
  "dryRun": false,
  "totalDates": 730,
  "skippedDates": 427,
  "fetchedDates": 60,
  "remainingDates": 243,
  "fetchedRows": 3402,
  "inserted": 3402,
  "updated": 0,
  "failedCount": 0
}
Failed dates: none

EXIT=0
```

### Chunk 4 (`logs/backfill-4.log`, `--days 730 --limit 60`)

```text
[backfill] UPSERT batch=500 -> inserted=500, updated=0
[542/730] 2025-06-06 FETCHED rows=54 provinces=3 (buffered=114)
[543/730] 2025-06-05 FETCHED rows=54 provinces=3 (buffered=168)
[544/730] 2025-06-04 FETCHED rows=54 provinces=3 (buffered=222)
[545/730] 2025-06-03 FETCHED rows=54 provinces=3 (buffered=276)
[546/730] 2025-06-02 FETCHED rows=54 provinces=3 (buffered=330)
[547/730] 2025-06-01 FETCHED rows=54 provinces=3 (buffered=384)
[backfill] UPSERT batch=384 -> inserted=384, updated=0

=== BACKFILL SUMMARY ===
{
  "window": "2024-11-30..2026-11-29",
  "days": 730,
  "dryRun": false,
  "totalDates": 730,
  "skippedDates": 487,
  "fetchedDates": 60,
  "remainingDates": 183,
  "fetchedRows": 3384,
  "inserted": 3384,
  "updated": 0,
  "failedCount": 0
}
Failed dates: none

EXIT=0
```

## Final Per-Province Tab Counts & Row Validation (`logs/audit-after.log`)

```text
[audit-sheets] target=script.google.com/macros/s/***/exec | token=*** | validate=true
[audit-sheets] latest (21 province tabs):
  - An Giang: rows=1404 | dates=78 | latest=2026-11-26
  - Bạc Liêu: rows=1404 | dates=78 | latest=2026-11-24
  - Bến Tre: rows=1404 | dates=78 | latest=2026-11-24
  - Bình Dương: rows=1404 | dates=78 | latest=2026-11-27
  - Bình Phước: rows=1404 | dates=78 | latest=2026-11-28
  - Bình Thuận: rows=1404 | dates=78 | latest=2026-11-26
  - Cà Mau: rows=1404 | dates=78 | latest=2026-11-23
  - Cần Thơ: rows=1404 | dates=78 | latest=2026-11-25
  - Đà Lạt: rows=1422 | dates=79 | latest=2026-11-29
  - Đồng Nai: rows=1404 | dates=78 | latest=2026-11-25
  - Đồng Tháp: rows=1404 | dates=78 | latest=2026-11-23
  - Hậu Giang: rows=1404 | dates=78 | latest=2026-11-28
  - Kiên Giang: rows=1422 | dates=79 | latest=2026-11-29
  - Long An: rows=1404 | dates=78 | latest=2026-11-28
  - Sóc Trăng: rows=1404 | dates=78 | latest=2026-11-25
  - Tây Ninh: rows=1404 | dates=78 | latest=2026-11-26
  - Tiền Giang: rows=1422 | dates=79 | latest=2026-11-29
  - TP.HCM: rows=2808 | dates=156 | latest=2026-11-28
  - Trà Vinh: rows=1404 | dates=78 | latest=2026-11-27
  - Vĩnh Long: rows=1404 | dates=78 | latest=2026-11-27
  - Vũng Tàu: rows=1404 | dates=78 | latest=2026-11-24
[audit-sheets] TOTAL: tabs=21 | province-dates=1719 | rows=30942
[audit-sheets] VALIDATION PASSED: all 1719 province-dates have 18 valid rows and 0 duplicate keys.

EXIT=0
```

## Final Status Summary

- **Chunks completed in this run**: 4 of 4 (`--days 730 --limit 60` each; `+240` dates, `+13,572` rows inserted, `0` updated).
- **Total stored coverage**: **547 / 730 dates** (`2025-06-01..2026-11-29`), **30,942 valid rows** across **21 province tabs** (`1,719` province-dates, 18 valid rows each, 0 duplicate keys).
- **Remaining unfetched dates**: **183 dates** (`2024-11-30..2025-05-31`, ~4 more 60-date chunks to reach 730/730).
- **Failed dates**: None (`0` failures across all 4 chunks).
