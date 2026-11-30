# Schedule-Aware Fetching & Stored Tabs Audit Report

- **Generated (UTC)**: `2026-11-30 07:06 UTC`
- **Scope**:
  1. Add `lib/scraper/schedule.ts` defining the canonical XSMN weekday lineup (Mon–Sun).
  2. Update `lib/scraper/parser.ts`, `lib/scraper/fetcher.ts`, and `lib/scraper/backfill.ts` so the fetcher rejects and logs (storing nothing) whenever a page's displayed draw date differs from the requested date or its provinces differ from that weekday's lineup, and so a date is considered done only when all lineup provinces for that weekday are stored.
  3. Verify schedule validation (acceptance and rejection cases).
  4. Audit all stored Google Sheets province tabs against the weekday schedule, listing all mismatches and per-province dates for `2026-02-10..2026-02-24`.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, full `APPS_SCRIPT_URL`) are masked (`***` / `script.google.com/macros/s/***/exec`).

---

## Step 1: Code Changes & Module Line Counts

- Created `lib/scraper/schedule.ts` (162 lines): canonical Mon–Sun XSMN weekday lineup (`XSMN_WEEKDAY_LINEUP`), `getWeekdayLineup`, `getWeekdayName`, `getAllScheduledProvinces`, `isProvinceScheduledOnDate`, `compareLineup`, `getMissingLineupProvinces`, and `isDateLineupStored`.
- Updated `lib/scraper/parser.ts` (197 lines): added `extractDisplayedDrawDate` (inspects the primary result block's `.list-link` / `.block-main-heading` / `h2.class-title-list-link` / `h1` / `title`) and `parseXsmnPage`.
- Updated `lib/scraper/fetcher.ts` (189 lines): added `parseAndValidateHtml` and `getRejectionReason` to `XosoDaiPhatFetcher`; rejects and logs (returning `[]`, storing nothing) whenever the displayed draw date differs from the requested date or the parsed provinces differ from that weekday's lineup.
- Updated `lib/scraper/backfill.ts` (187 lines): a date is skipped/considered done ONLY when `isDateLineupStored` confirms all weekday lineup provinces are stored with 18 rows each; logs fetcher rejection reasons on failure.
- Updated `lib/scraper/index.ts` (49 lines) and `scripts/backfill.ts` (132 lines).
- Created verification and audit scripts: `scripts/verify-schedule.ts` (114 lines) and `scripts/audit-schedule.ts` (180 lines).

## Step 2: Schedule Validation Verification (`npx tsx scripts/verify-schedule.ts`)

```text
=== XSMN WEEKDAY LINEUP ===
  Sun (3): Tiền Giang, Kiên Giang, Đà Lạt
  Mon (3): TP.HCM, Đồng Tháp, Cà Mau
  Tue (3): Bến Tre, Vũng Tàu, Bạc Liêu
  Wed (3): Đồng Nai, Cần Thơ, Sóc Trăng
  Thu (3): Tây Ninh, An Giang, Bình Thuận
  Fri (3): Vĩnh Long, Bình Dương, Trà Vinh
  Sat (4): TP.HCM, Long An, Bình Phước, Hậu Giang
Total unique scheduled provinces: 21

=== CASE 1: Valid page (2026-11-29 Sun) ===
  parsedRows=54, rejection=none

=== CASE 2: Displayed draw date differs from requested ===
  [log] [fetcher] REJECT 2026-11-28: Displayed draw date "2026-11-29" differs from requested "2026-11-28"
  parsedRows=0

=== CASE 3: Provinces differ from weekday lineup ===
  [log] [fetcher] REJECT 2026-11-29: Provinces [Tiền Giang, Bến Tre, Đà Lạt] differ from Sun lineup [Tiền Giang, Kiên Giang, Đà Lạt]
  parsedRows=0

=== CASE 4: Date completion requires ALL lineup provinces ===
  wrong3=false, partial2=false, exactLineup=true

=== CASE 5: Live empty/future page rejected ===
  [log] [fetcher] REJECT 2026-12-31: Provinces [] differ from Thu lineup [Tây Ninh, An Giang, Bình Thuận]
  2026-12-31 parsedRows=0

ALL SCHEDULE CHECKS PASSED (3 rejection log(s) captured).
```

## Step 3: Live Google Sheets Schedule Audit (`npx tsx scripts/audit-schedule.ts`)

```text
[audit-schedule] target=script.google.com/macros/s/***/exec | token=***
[audit-schedule] Tabs loaded: 21 (scheduled=21, unscheduledTabs=0, missingTabs=0)
[audit-schedule] Scanned 30942 rows across 547 stored dates (2025-06-01..2026-11-29).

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

## Step 4: Build & Lint Verification

- `compile_applet`: **Build succeeded**
- `lint_applet` (`eslint .`): **Linting completed successfully** (0 errors, 0 warnings)
