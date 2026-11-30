# Backfill Completion, Schedule Audit, Extra-Row Investigation & Parser Split Report

- **Generated (UTC)**: `2026-11-30 07:38 UTC`
- **Prior Chunk Status**: Chunk 3 (`logs/backfill-done-3.log`) completed cleanly (`skippedDates=667`, `fetchedDates=60`, `inserted=3384`, `updated=0`, `failedCount=0`, `remainingDates=3`: `2024-12-02`, `2024-12-01`, `2024-11-30`).
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, full `APPS_SCRIPT_URL`) are masked (`***` / `script.google.com/macros/s/***/exec`).

---

## Step 1: Final Backfill Chunk (`--days 730 --limit 35`, `logs/backfill-finish-1.log`)

```text
[backfill] target=script.google.com/macros/s/***/exec | token=*** | days=730 | dryRun=false | limit=35
[backfill] Loading existing date+province pairs (2024-11-30..2026-11-29)...
[backfill] Loaded 41131 existing row(s) across 727 date(s).
... (727 already-stored dates skipped: 2026-11-29..2024-12-03) ...
[728/730] 2024-12-02 FETCHED rows=54 provinces=3 (buffered=54)
[729/730] 2024-12-01 FETCHED rows=54 provinces=3 (buffered=108)
[730/730] 2024-11-30 FETCHED rows=72 provinces=4 (buffered=180)
[backfill] UPSERT batch=180 -> inserted=180, updated=0

=== BACKFILL SUMMARY ===
{
  "window": "2024-11-30..2026-11-29",
  "days": 730,
  "dryRun": false,
  "totalDates": 730,
  "skippedDates": 727,
  "fetchedDates": 3,
  "remainingDates": 0,
  "fetchedRows": 180,
  "inserted": 180,
  "updated": 0,
  "failedCount": 0
}
Failed dates: none

[finish-1] EXIT_CODE=0
```

## Step 2: Full Schedule Audit Across All 21 Province Tabs (`logs/audit-schedule-final.log`)

```text
[audit-schedule] target=script.google.com/macros/s/***/exec | token=***
[audit-schedule] Tabs loaded: 21 (scheduled=21, unscheduledTabs=0, missingTabs=0)
[audit-schedule] Scanned 41310 rows across 730 stored dates (2024-11-30..2026-11-29).

=== 1. SCHEDULE MISMATCHES ACROSS ALL STORED TABS ===
Wrong-weekday (province, date) entries: 0
Dates with lineup or row-count mismatches: 0
  (none — every stored date matches its weekday lineup with 18 rows per province)

=== 2. DATE-BY-DATE AUDIT (2026-02-10..2026-02-24) ===
  2026-02-10 (Tue): stored=[Bạc Liêu(18), Bến Tre(18), Vũng Tàu(18)] | expected=[Bến Tre, Vũng Tàu, Bạc Liêu] => OK
  2026-02-11 (Wed): stored=[Cần Thơ(18), Đồng Nai(18), Sóc Trăng(18)] | expected=[Đồng Nai, Cần Thơ, Sóc Trăng] => OK
  2026-02-12 (Thu): stored=[An Giang(18), Bình Thuận(18), Tây Ninh(18)] | expected=[Tây Ninh, An Giang, Bình Thuận] => OK
  2026-02-13 (Fri): stored=[Bình Dương(18), Trà Vinh(18), Vĩnh Long(18)] | expected=[Vĩnh Long, Bình Dương, Trà Vinh] => OK
  2026-02-14 (Sat): stored=[Bình Phước(18), Hậu Giang(18), Long An(18), TP.HCM(18)] | expected=[TP.HCM, Long An, Bình Phước, Hậu Giang] => OK
  2026-02-15 (Sun): stored=[Đà Lạt(18), Kiên Giang(18), Tiền Giang(18)] | expected=[Tiền Giang, Kiên Giang, Đà Lạt] => OK
  2026-02-16 (Mon): stored=[Cà Mau(18), Đồng Tháp(18), TP.HCM(18)] | expected=[TP.HCM, Đồng Tháp, Cà Mau] => OK
  2026-02-17 (Tue): stored=[Bạc Liêu(18), Bến Tre(18), Vũng Tàu(18)] | expected=[Bến Tre, Vũng Tàu, Bạc Liêu] => OK
  2026-02-18 (Wed): stored=[Cần Thơ(18), Đồng Nai(18), Sóc Trăng(18)] | expected=[Đồng Nai, Cần Thơ, Sóc Trăng] => OK
  2026-02-19 (Thu): stored=[An Giang(18), Bình Thuận(18), Tây Ninh(18)] | expected=[Tây Ninh, An Giang, Bình Thuận] => OK
  2026-02-20 (Fri): stored=[Bình Dương(18), Trà Vinh(18), Vĩnh Long(18)] | expected=[Vĩnh Long, Bình Dương, Trà Vinh] => OK
  2026-02-21 (Sat): stored=[Bình Phước(18), Hậu Giang(18), Long An(18), TP.HCM(18)] | expected=[TP.HCM, Long An, Bình Phước, Hậu Giang] => OK
  2026-02-22 (Sun): stored=[Đà Lạt(18), Kiên Giang(18), Tiền Giang(18)] | expected=[Tiền Giang, Kiên Giang, Đà Lạt] => OK
  2026-02-23 (Mon): stored=[Cà Mau(18), Đồng Tháp(18), TP.HCM(18)] | expected=[TP.HCM, Đồng Tháp, Cà Mau] => OK
  2026-02-24 (Tue): stored=[Bạc Liêu(18), Bến Tre(18), Vũng Tàu(18)] | expected=[Bến Tre, Vũng Tàu, Bạc Liêu] => OK

=== 3. PER-PROVINCE DATES (2026-02-10..2026-02-24) ===
  - An Giang: [2026-02-12(Thu), 2026-02-19(Thu)] (expected: 2026-02-12, 2026-02-19) | OK
  - Bạc Liêu: [2026-02-10(Tue), 2026-02-17(Tue), 2026-02-24(Tue)] (expected: 2026-02-10, 2026-02-17, 2026-02-24) | OK
  - Bến Tre: [2026-02-10(Tue), 2026-02-17(Tue), 2026-02-24(Tue)] (expected: 2026-02-10, 2026-02-17, 2026-02-24) | OK
  - Bình Dương: [2026-02-13(Fri), 2026-02-20(Fri)] (expected: 2026-02-13, 2026-02-20) | OK
  - Bình Phước: [2026-02-14(Sat), 2026-02-21(Sat)] (expected: 2026-02-14, 2026-02-21) | OK
  - Bình Thuận: [2026-02-12(Thu), 2026-02-19(Thu)] (expected: 2026-02-12, 2026-02-19) | OK
  - Cà Mau: [2026-02-16(Mon), 2026-02-23(Mon)] (expected: 2026-02-16, 2026-02-23) | OK
  - Cần Thơ: [2026-02-11(Wed), 2026-02-18(Wed)] (expected: 2026-02-11, 2026-02-18) | OK
  - Đà Lạt: [2026-02-15(Sun), 2026-02-22(Sun)] (expected: 2026-02-15, 2026-02-22) | OK
  - Đồng Nai: [2026-02-11(Wed), 2026-02-18(Wed)] (expected: 2026-02-11, 2026-02-18) | OK
  - Đồng Tháp: [2026-02-16(Mon), 2026-02-23(Mon)] (expected: 2026-02-16, 2026-02-23) | OK
  - Hậu Giang: [2026-02-14(Sat), 2026-02-21(Sat)] (expected: 2026-02-14, 2026-02-21) | OK
  - Kiên Giang: [2026-02-15(Sun), 2026-02-22(Sun)] (expected: 2026-02-15, 2026-02-22) | OK
  - Long An: [2026-02-14(Sat), 2026-02-21(Sat)] (expected: 2026-02-14, 2026-02-21) | OK
  - Sóc Trăng: [2026-02-11(Wed), 2026-02-18(Wed)] (expected: 2026-02-11, 2026-02-18) | OK
  - Tây Ninh: [2026-02-12(Thu), 2026-02-19(Thu)] (expected: 2026-02-12, 2026-02-19) | OK
  - Tiền Giang: [2026-02-15(Sun), 2026-02-22(Sun)] (expected: 2026-02-15, 2026-02-22) | OK
  - TP.HCM: [2026-02-14(Sat), 2026-02-16(Mon), 2026-02-21(Sat), 2026-02-23(Mon)] (expected: 2026-02-14, 2026-02-16, 2026-02-21, 2026-02-23) | OK
  - Trà Vinh: [2026-02-13(Fri), 2026-02-20(Fri)] (expected: 2026-02-13, 2026-02-20) | OK
  - Vĩnh Long: [2026-02-13(Fri), 2026-02-20(Fri)] (expected: 2026-02-13, 2026-02-20) | OK
  - Vũng Tàu: [2026-02-10(Tue), 2026-02-17(Tue), 2026-02-24(Tue)] (expected: 2026-02-10, 2026-02-17, 2026-02-24) | OK

[audit-schedule] EXIT_CODE=0
```

## Step 3: 7-Day Idempotency Verification (`--days 7`, `logs/backfill-days7-final.log`)

```text
[backfill] target=script.google.com/macros/s/***/exec | token=*** | days=7 | dryRun=false
[backfill] Loading existing date+province pairs (2026-11-23..2026-11-29)...
[backfill] Loaded 397 existing row(s) across 7 date(s).
[1/7] 2026-11-29 SKIP (all 3 lineup provinces stored)
[2/7] 2026-11-28 SKIP (all 4 lineup provinces stored)
[3/7] 2026-11-27 SKIP (all 3 lineup provinces stored)
[4/7] 2026-11-26 SKIP (all 3 lineup provinces stored)
[5/7] 2026-11-25 SKIP (all 3 lineup provinces stored)
[6/7] 2026-11-24 SKIP (all 3 lineup provinces stored)
[7/7] 2026-11-23 SKIP (all 3 lineup provinces stored)

=== BACKFILL SUMMARY ===
{
  "window": "2026-11-23..2026-11-29",
  "days": 7,
  "dryRun": false,
  "totalDates": 7,
  "skippedDates": 7,
  "fetchedDates": 0,
  "remainingDates": 0,
  "fetchedRows": 0,
  "inserted": 0,
  "updated": 0,
  "failedCount": 0
}
Failed dates: none

[days7] EXIT_CODE=0
```

## Step 4: Extra Row Investigation (`logs/find-extra-row.log`, read-only — not deleted)

- **Tab**: `TEST`
- **Content**: `{"date":"2026-11-28","province":"TEST","prize":"DB","position":1,"number":"482915"}`
- **Explanation**: `SheetsRepository.query({ fromDate, toDate })` reads all tabs including `TEST` (created by `scripts/check-sheets.ts`), whereas the schedule audit skips `TEST`/`draws` (`41311` vs `41310` rows across 730 dates; `30943` vs `30942` prior; `397` vs `396` over 7 days).

```text
[find-extra-row] target=script.google.com/macros/s/***/exec | token=***
[find-extra-row] Total tabs from latest=22 (scheduled=21, nonScheduled=1: [TEST])
[find-extra-row] Non-scheduled tab "TEST" (latest=2026-11-28): 1 row(s)
  TAB="TEST" ROW={"date":"2026-11-28","province":"TEST","prize":"DB","position":1,"number":"482915"}
[find-extra-row] Window query (2024-11-30..2026-11-29): total=41311, scheduled=41310, nonScheduled=1
  EXTRA_IN_WINDOW province/tab="TEST" ROW={"date":"2026-11-28","province":"TEST","prize":"DB","position":1,"number":"482915"}

[find-extra-row] EXIT_CODE=0
```

## Step 5: Split `lib/scraper/parser.ts` & Verbatim `npm run build` Output

- Split `lib/scraper/parser.ts` (previously 198 lines) into two single-responsibility modules:
  - `lib/scraper/normalize.ts` (53 lines): URL formatting (`formatXosoDaiPhatUrl`), province name/key normalization (`normalizeProvinceName`, `normalizeProvinceKey`), and prize label mapping (`parsePrizeCode`).
  - `lib/scraper/parser.ts` (146 lines): Cheerio HTML parsing (`extractLatestDrawDates`, `extractDisplayedDrawDate`, `parseXsmnPage`, `parseXsmnHtml`, `ParsedXsmnPage`).
- Updated imports in `lib/scraper/schedule.ts` (162 lines), `lib/scraper/fetcher.ts` (185 lines), `lib/scraper/backfill.ts` (187 lines), and barrel exports in `lib/scraper/index.ts` (51 lines).
- Re-verified `npx tsx scripts/verify-schedule.ts` after split: `ALL SCHEDULE CHECKS PASSED (3 rejection log(s) captured).`

### Verbatim `npm run build` Output (`NODE_ENV=production npm run build`)

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 7.3s
   Skipping linting
   Checking validity of types ...
   Collecting page data ...
   Generating static pages (0/4) ...
   Generating static pages (1/4) 
   Generating static pages (2/4) 
   Generating static pages (3/4) 
 ✓ Generating static pages (4/4)
   Finalizing page optimization ...
   Collecting build traces ...

Route (app)                                 Size  First Load JS
┌ ○ /                                      123 B         103 kB
└ ○ /_not-found                            995 B         103 kB
+ First Load JS shared by all             102 kB
  ├ chunks/255-864ef5436c005440.js       46.3 kB
  ├ chunks/4bd1b696-21f374d1156f834a.js  54.2 kB
  └ other shared chunks (total)          1.84 kB


○  (Static)  prerendered as static content
```
