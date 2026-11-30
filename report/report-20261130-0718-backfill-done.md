# Full 730-Day Backfill Completion & Schedule Audit Report

- **Generated (UTC)**: `2026-11-30 07:18 UTC`
- **Target Window**: `2024-11-30..2026-11-29` (`--days 730`, remaining 183 dates: `2024-11-30..2025-05-31`)
- **Fetcher**: Schedule-aware `XosoDaiPhatFetcher` (validates displayed draw date + Mon–Sun weekday lineup; stores nothing on mismatch)
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, full `APPS_SCRIPT_URL`) are masked (`***` / `script.google.com/macros/s/***/exec`).

---

## Step 1.1: Backfill Chunk 1 (`--days 730 --limit 60`, `logs/backfill-done-1.log`)

```text
[backfill] target=script.google.com/macros/s/***/exec | token=*** | days=730 | dryRun=false | limit=60
[backfill] Loading existing date+province pairs (2024-11-30..2026-11-29)...
[backfill] Loaded 30943 existing row(s) across 547 date(s).
... (547 already-stored dates skipped: 2026-11-29..2025-06-01) ...
[548/730] 2025-05-31 FETCHED rows=72 provinces=4 (buffered=72)
...
[600/730] 2025-04-09 FETCHED rows=54 provinces=3 (buffered=506)
[backfill] UPSERT batch=500 -> inserted=500, updated=0
[601/730] 2025-04-08 FETCHED rows=54 provinces=3 (buffered=60)
[602/730] 2025-04-07 FETCHED rows=54 provinces=3 (buffered=114)
[603/730] 2025-04-06 FETCHED rows=54 provinces=3 (buffered=168)
[604/730] 2025-04-05 FETCHED rows=72 provinces=4 (buffered=240)
[605/730] 2025-04-04 FETCHED rows=54 provinces=3 (buffered=294)
[606/730] 2025-04-03 FETCHED rows=54 provinces=3 (buffered=348)
[607/730] 2025-04-02 FETCHED rows=54 provinces=3 (buffered=402)
[backfill] UPSERT batch=402 -> inserted=402, updated=0

=== BACKFILL SUMMARY ===
{
  "window": "2024-11-30..2026-11-29",
  "days": 730,
  "dryRun": false,
  "totalDates": 730,
  "skippedDates": 547,
  "fetchedDates": 60,
  "remainingDates": 123,
  "fetchedRows": 3402,
  "inserted": 3402,
  "updated": 0,
  "failedCount": 0
}
Failed dates: none

[chunk-1] EXIT_CODE=0
```

## Step 1.2: Backfill Chunk 2 (`--days 730 --limit 60`, `logs/backfill-done-2.log`)

```text
[608/730] 2025-04-01 FETCHED rows=54 provinces=3 (buffered=54)
...
[660/730] 2025-02-08 FETCHED rows=72 provinces=4 (buffered=506)
[backfill] UPSERT batch=500 -> inserted=500, updated=0
[661/730] 2025-02-07 FETCHED rows=54 provinces=3 (buffered=60)
[662/730] 2025-02-06 FETCHED rows=54 provinces=3 (buffered=114)
[663/730] 2025-02-05 FETCHED rows=54 provinces=3 (buffered=168)
[664/730] 2025-02-04 FETCHED rows=54 provinces=3 (buffered=222)
[665/730] 2025-02-03 FETCHED rows=54 provinces=3 (buffered=276)
[666/730] 2025-02-02 FETCHED rows=54 provinces=3 (buffered=330)
[667/730] 2025-02-01 FETCHED rows=72 provinces=4 (buffered=402)
[backfill] UPSERT batch=402 -> inserted=402, updated=0

=== BACKFILL SUMMARY ===
{
  "window": "2024-11-30..2026-11-29",
  "days": 730,
  "dryRun": false,
  "totalDates": 730,
  "skippedDates": 607,
  "fetchedDates": 60,
  "remainingDates": 63,
  "fetchedRows": 3402,
  "inserted": 3402,
  "updated": 0,
  "failedCount": 0
}
Failed dates: none

[chunk-2] EXIT_CODE=0
```
