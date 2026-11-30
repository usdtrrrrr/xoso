# Post-Restart Workspace Verification, Parser Split & Build Recovery Report

- **Generated (UTC)**: `2026-11-30 08:08 UTC`
- **Scope**:
  1. Verify workspace integrity after the sandbox restart: real file tree, line counts of every file under `lib/scraper/` and `lib/db/`, and check all required files (`RULES.md`, `schedule.ts`, `fetcher.ts`, `backfill.ts`, `scripts/`, `.github/workflows/sync-fork.yml`).
  2. Verify/complete the split of `lib/scraper/parser.ts` into `lib/scraper/normalize.ts` + `lib/scraper/parser.ts` with all imports updated and every file strictly under 200 lines.
  3. Run `npm run build` and record verbatim output.
  4. Run `--days 7` backfill against live Google Sheets to prove zero fetches and zero inserts.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, full `APPS_SCRIPT_URL`) are masked (`***` / `script.google.com/macros/s/***/exec`).

---

## Step 1: Workspace Integrity Check (Real File Tree & Line Counts)

All required files (`RULES.md`, `.github/workflows/sync-fork.yml`, `lib/scraper/schedule.ts`, `lib/scraper/fetcher.ts`, `lib/scraper/backfill.ts`, `lib/scraper/normalize.ts`, `lib/scraper/parser.ts`, `scripts/*`, `lib/db/*`) are present and intact; zero files were missing or needed restoration.

### Real File Tree

```text
.
./app
./app/globals.css
./app/layout.tsx
./app/page.tsx
./bun.lock
./data
./data/draws.json
./.env.example
./eslint.config.mjs
./.eslintrc.json
./.github
./.github/workflows
./.github/workflows/sync-fork.yml
./.gitignore
./hooks
./hooks/use-mobile.ts
./lib
./lib/db
./lib/db/env.ts
./lib/db/factory.ts
./lib/db/index.ts
./lib/db/json-repository.ts
./lib/db/repository.ts
./lib/db/sheets-repository.ts
./lib/db/types.ts
./lib/scraper
./lib/scraper/backfill.ts
./lib/scraper/date-range.ts
./lib/scraper/fetcher.ts
./lib/scraper/index.ts
./lib/scraper/normalize.ts
./lib/scraper/parser.ts
./lib/scraper/schedule.ts
./lib/scraper/sync.ts
./lib/scraper/types.ts
./lib/stats
./lib/stats/index.ts
./lib/stats/types.ts
./lib/utils.ts
./metadata.json
./next.config.ts
./next-env.d.ts
./package.json
./postcss.config.mjs
./report
./report/report-20261128-1207-init.md
./report/report-20261128-1216-sheets.md
./report/report-20261128-1234-live-check.md
./report/report-20261128-1241-live-check2.md
./report/report-20261128-1253-live-check3.md
./report/report-20261128-1446-live-check4.md
./report/report-20261130-0559-fetcher.md
./report/report-20261130-0645-backfill-final.md
./report/report-20261130-0706-schedule.md
./report/report-20261130-0718-backfill-done.md
./report/report-20261130-0738-backfill-finish.md
./report/report-20261130-0808-recovery.md
./RULES.md
./scripts
./scripts/audit-schedule.ts
./scripts/audit-sheets.ts
./scripts/backfill.ts
./scripts/check-sheets.ts
./scripts/find-extra-row.ts
./scripts/verify-fetcher.ts
./scripts/verify-schedule.ts
./tests
./tests/fixtures
./tests/fixtures/xsmn-2026-11-29.html
./tsconfig.json
```

### Line Counts (`lib/scraper/`, `lib/db/`, `scripts/`, key files)

```text
=== lib/scraper/ ===
  187 lib/scraper/backfill.ts
   95 lib/scraper/date-range.ts
  185 lib/scraper/fetcher.ts
   51 lib/scraper/index.ts
   53 lib/scraper/normalize.ts
  146 lib/scraper/parser.ts
  162 lib/scraper/schedule.ts
   70 lib/scraper/sync.ts
   34 lib/scraper/types.ts
  983 total

=== lib/db/ ===
  159 lib/db/env.ts
   27 lib/db/factory.ts
   26 lib/db/index.ts
   93 lib/db/json-repository.ts
   13 lib/db/repository.ts
  195 lib/db/sheets-repository.ts
   45 lib/db/types.ts
  558 total

=== key files check ===
OK   RULES.md (32 lines)
OK   .github/workflows/sync-fork.yml (25 lines)
OK   lib/scraper/schedule.ts (162 lines)
OK   lib/scraper/fetcher.ts (185 lines)
OK   lib/scraper/backfill.ts (187 lines)
OK   lib/scraper/normalize.ts (53 lines)
OK   lib/scraper/parser.ts (146 lines)

=== scripts/ ===
  180 scripts/audit-schedule.ts
  133 scripts/audit-sheets.ts
  132 scripts/backfill.ts
   80 scripts/check-sheets.ts
   81 scripts/find-extra-row.ts
  174 scripts/verify-fetcher.ts
  114 scripts/verify-schedule.ts
  894 total
```

## Step 2: Parser Split Verification

- `lib/scraper/normalize.ts` (53 lines): exports `formatXosoDaiPhatUrl`, `normalizeProvinceName`, `normalizeProvinceKey`, and `parsePrizeCode`.
- `lib/scraper/parser.ts` (146 lines): imports `normalizeProvinceName` and `parsePrizeCode` from `./normalize` and exports Cheerio HTML parsing (`extractLatestDrawDates`, `extractDisplayedDrawDate`, `parseXsmnPage`, `parseXsmnHtml`, `ParsedXsmnPage`).
- All sibling imports (`schedule.ts`, `fetcher.ts`, `backfill.ts`, `index.ts`) point directly to `./normalize` and `./parser`, and every source file is strictly under 200 lines.

## Step 3: Verbatim `npm run build` Output (`NODE_ENV=production npm run build`)

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 2.4s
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

## Step 4: 7-Day Backfill Idempotency Check (`npx tsx scripts/backfill.ts --days 7`)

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
