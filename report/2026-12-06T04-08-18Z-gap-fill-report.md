# 14-Day Data Gap Fill & 7-Day Daily Sync Lookback Report

- **Generated (UTC)**: `2026-12-06T04-08-18Z`
- **Previous Commit**: `6d608f1` (`docs: add git commit and diff rules to RULES.md with setup report`)
- **Scope**:
  1. Run `npx tsx scripts/backfill.ts --days 14` against Google Sheets to detect and fill any missing dates in the last 14 days.
  2. Raise the default daily sync lookback in `lib/scraper/daily-sync.ts` (and `scripts/daily-sync.ts`) from `3` to `7` days.
  3. Run `npx tsx scripts/audit-schedule.ts` and `npm run build` (`NODE_ENV=production`).
  4. Record verbatim masked outputs and literal `git diff --stat` against `6d608f1`, then commit.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked (`***`).

---

## 1. Literal `git diff --stat` (Against Previous Commit `6d608f1`)

```text
 lib/scraper/daily-sync.ts | 8 ++++----
 scripts/daily-sync.ts     | 1 -
 2 files changed, 4 insertions(+), 5 deletions(-)
```

## 2. 14-Day Backfill Output (`npx tsx scripts/backfill.ts --days 14`)

```text
[backfill] target=script.google.com/macros/s/***/exec | token=*** | days=14 | dryRun=false
[backfill] Loading existing date+province pairs (2026-11-22..2026-12-05)...
[backfill] Loaded 505 existing row(s) across 9 date(s).
[1/14] 2026-12-05 FETCHED rows=72 provinces=4 (buffered=72)
[2/14] 2026-12-04 FETCHED rows=54 provinces=3 (buffered=126)
[3/14] 2026-12-03 FETCHED rows=54 provinces=3 (buffered=180)
[4/14] 2026-12-02 FETCHED rows=54 provinces=3 (buffered=234)
[5/14] 2026-12-01 FETCHED rows=54 provinces=3 (buffered=288)
[6/14] 2026-11-30 SKIP (all 3 lineup provinces stored)
[7/14] 2026-11-29 SKIP (all 3 lineup provinces stored)
[8/14] 2026-11-28 SKIP (all 4 lineup provinces stored)
[9/14] 2026-11-27 SKIP (all 3 lineup provinces stored)
[10/14] 2026-11-26 SKIP (all 3 lineup provinces stored)
[11/14] 2026-11-25 SKIP (all 3 lineup provinces stored)
[12/14] 2026-11-24 SKIP (all 3 lineup provinces stored)
[13/14] 2026-11-23 SKIP (all 3 lineup provinces stored)
[14/14] 2026-11-22 SKIP (all 3 lineup provinces stored)
[backfill] UPSERT batch=288 -> inserted=288, updated=0

=== BACKFILL SUMMARY ===
{
  "window": "2026-11-22..2026-12-05",
  "days": 14,
  "dryRun": false,
  "totalDates": 14,
  "skippedDates": 9,
  "fetchedDates": 5,
  "remainingDates": 0,
  "fetchedRows": 288,
  "inserted": 288,
  "updated": 0,
  "failedCount": 0
}
Failed dates: none
```

## 3. Schedule Audit Output (`npx tsx scripts/audit-schedule.ts`)

```text
[audit-schedule] target=script.google.com/macros/s/***/exec | token=***
[audit-schedule] Tabs loaded: 21 (scheduled=21, unscheduledTabs=0, missingTabs=0)
[audit-schedule] Scanned 41652 rows across 736 stored dates (2024-11-30..2026-12-05).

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
```

## 4. Build & Lint Output (`npm run lint` + `NODE_ENV=production npm run build`)

```text
> ai-studio-applet@0.1.0 lint
> eslint .

> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 4.7s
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
┌ ƒ /                                    2.64 kB         108 kB
├ ○ /_not-found                            995 B         103 kB
├ ƒ /[province]                          1.98 kB         108 kB
├ ƒ /api/revalidate                        131 B         103 kB
├ ƒ /do-ve-so                               2 kB         108 kB
├ ƒ /ket-qua/[day]                          2 kB         108 kB
├ ƒ /robots.txt                            131 B         103 kB
└ ƒ /sitemap.xml                           131 B         103 kB
+ First Load JS shared by all             102 kB
  ├ chunks/255-864ef5436c005440.js       46.3 kB
  ├ chunks/4bd1b696-21f374d1156f834a.js  54.2 kB
  └ other shared chunks (total)          1.87 kB

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

## 5. Relevant File Tree

```text
lib/scraper/daily-sync.ts
scripts/daily-sync.ts
scripts/backfill.ts
scripts/audit-schedule.ts
report/2026-12-06T04-08-18Z-gap-fill-report.md
```
