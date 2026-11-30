# First Stats UI — Home Weekday Directory & Province Heatmap Report

- **Generated (UTC)**: `2026-11-30 09:54 UTC`
- **Scope**:
  1. Home page (`app/page.tsx`): list all 21 XSMN provinces grouped by weekday from `lib/scraper/schedule.ts`, linking to `app/[province]/page.tsx` via URL-safe slugs (e.g., `/tp-hcm`).
  2. Province page (`app/[province]/page.tsx`): Server Components only, reading via cached repository (`getDrawRepository()`) and `lib/stats` (`lotoFrequency`, `lotoGan`), with modular components in `app/_components/` (one component per file, every file under 200 lines):
     - 10×10 loto heatmap (`00`–`99`) with range switch via `?range=30|60|90|all`.
     - Top-20 loto gan table.
     - Clear Vietnamese notice that lottery draws are random and historical statistics cannot predict future results.
  3. Mobile-first Tailwind styling with crisp Vietnamese typography and labels.
  4. Verify via `npm run build`, `next start`, and `curl /tp-hcm?range=30`: record heatmap cell count (expect `100`) and first 3 cells' HTML, plus verbatim build output.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked and never logged.

---

## Step 1: Files Created / Updated, Server Component Check & Line Counts (`wc -l`)

Verified **zero** `'use client'` directives under `app/` (`NO_USE_CLIENT_IN_APP`). Every file is strictly under 200 lines and follows one component per file under `app/_components/`:

- `lib/provinces.ts` — URL-safe slug generator (`toProvinceSlug`), 21-province lookup (`getProvinceBySlug`), and Mon–Sun weekday groupings derived from `lib/scraper/schedule.ts`.
- `app/layout.tsx` — Vietnamese locale (`lang="vi"`), `Plus Jakarta Sans` + `JetBrains Mono`, neutral slate canvas.
- `app/page.tsx` — Home page listing all 21 XSMN provinces grouped by weekday (`WeekdayDirectory`), linking to `/[slug]`.
- `app/[province]/page.tsx` — Province stats Server Component reading via cached `getDrawRepository().query({ province })` and `lib/stats` (`lotoFrequency`, `lotoGan`), supporting `?range=30|60|90|all`.
- `app/[province]/not-found.tsx` — Vietnamese 404 view for unknown province slugs.
- `app/_components/SiteHeader.tsx` — Clean 1-row top bar with brand wordmark, quick province links, and primary action.
- `app/_components/WeekdayDirectory.tsx` — Responsive 7-day province directory grid.
- `app/_components/RangeSwitch.tsx` — Query-param range switcher (`30 kỳ`, `60 kỳ`, `90 kỳ`, `Tất cả`).
- `app/_components/LotoHeatmap.tsx` — Mobile-first 10×10 loto `00`–`99` heatmap with accessible 5-step teal/slate intensity scale and numeric counts.
- `app/_components/LotoGanTable.tsx` — Top-20 loto gan table with tabular numerals.
- `app/_components/RandomnessNotice.tsx` — Vietnamese disclaimer stating draws are random and historical stats cannot predict results.

```text
NO_USE_CLIENT_IN_APP
  102 lib/provinces.ts
   53 app/layout.tsx
   47 app/page.tsx
  128 app/[province]/page.tsx
   27 app/[province]/not-found.tsx
  113 app/_components/LotoGanTable.tsx
  120 app/_components/LotoHeatmap.tsx
   17 app/_components/RandomnessNotice.tsx
   47 app/_components/RangeSwitch.tsx
   72 app/_components/SiteHeader.tsx
   60 app/_components/WeekdayDirectory.tsx
  786 total
```

### Real File Tree (`app/` & `lib/`)

```text
app
app/api
app/api/revalidate
app/api/revalidate/route.ts
app/_components
app/_components/LotoGanTable.tsx
app/_components/LotoHeatmap.tsx
app/_components/RandomnessNotice.tsx
app/_components/RangeSwitch.tsx
app/_components/SiteHeader.tsx
app/_components/WeekdayDirectory.tsx
app/globals.css
app/layout.tsx
app/page.tsx
app/[province]
app/[province]/not-found.tsx
app/[province]/page.tsx
lib
lib/db
lib/db/cached-repository.ts
lib/db/env.ts
lib/db/factory.ts
lib/db/index.ts
lib/db/json-repository.ts
lib/db/repository.ts
lib/db/sheets-repository.ts
lib/db/types.ts
lib/provinces.ts
lib/scraper
lib/scraper/backfill.ts
lib/scraper/daily-sync.ts
lib/scraper/date-range.ts
lib/scraper/fetcher.ts
lib/scraper/hcm-clock.ts
lib/scraper/index.ts
lib/scraper/normalize.ts
lib/scraper/parser.ts
lib/scraper/schedule.ts
lib/scraper/sync.ts
lib/scraper/types.ts
lib/stats
lib/stats/index.ts
lib/stats/loto-frequency.ts
lib/stats/loto-gan.ts
lib/stats/loto-helpers.ts
lib/stats/special-prize.ts
lib/stats/types.ts
lib/utils.ts
```

---

## Step 2: `next start` Verification (`GET /` & `GET /tp-hcm?range=30`, `logs/ui-province-curl.log`)

Started production Next.js server (`npx next start -H 127.0.0.1 -p 3005`) with live credentials forwarded in-memory, requested `/` and `/tp-hcm?range=30` (twice to confirm cache hit), verified `heatmapCellCount=100` and `ganTableRowCount=20`, and captured the exact first 3 cells' HTML:

```text
GET / -> HTTP 200 (bytes=59559)
GET /tp-hcm?range=30 (run #1) -> HTTP 200 (bytes=165330, 4286.2 ms)
GET /tp-hcm?range=30 (run #2, cached) -> HTTP 200 (92.0 ms)
heatmapCellCount=100
ganTableRowCount=20
hasRandomnessNotice=true

=== FIRST 3 HEATMAP CELLS HTML ===
--- Cell 1 ---
<div role="gridcell" data-heatmap-cell="true" data-loto="00" data-count="8" title="Loto 00: 8 lần · Gần nhất 2026-11-21" class="flex flex-col items-center justify-center rounded-md border px-0.5 py-1.5 text-center sm:py-2.5 border-teal-700 bg-teal-600 text-white"><span class="font-mono text-[11px] font-bold leading-tight tabular-nums sm:text-sm">00</span><span class="mt-0.5 font-mono text-[10px] leading-tight tabular-nums opacity-85 sm:text-xs">8</span></div>
--- Cell 2 ---
<div role="gridcell" data-heatmap-cell="true" data-loto="01" data-count="3" title="Loto 01: 3 lần · Gần nhất 2026-09-26" class="flex flex-col items-center justify-center rounded-md border px-0.5 py-1.5 text-center sm:py-2.5 border-teal-200 bg-teal-50 text-teal-900"><span class="font-mono text-[11px] font-bold leading-tight tabular-nums sm:text-sm">01</span><span class="mt-0.5 font-mono text-[10px] leading-tight tabular-nums opacity-85 sm:text-xs">3</span></div>
--- Cell 3 ---
<div role="gridcell" data-heatmap-cell="true" data-loto="02" data-count="8" title="Loto 02: 8 lần · Gần nhất 2026-11-23" class="flex flex-col items-center justify-center rounded-md border px-0.5 py-1.5 text-center sm:py-2.5 border-teal-700 bg-teal-600 text-white"><span class="font-mono text-[11px] font-bold leading-tight tabular-nums sm:text-sm">02</span><span class="mt-0.5 font-mono text-[10px] leading-tight tabular-nums opacity-85 sm:text-xs">8</span></div>
```

---

## Step 3: Production Build (`NODE_ENV=production npm run build`, `logs/ui-province-build.log`)

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 5.4s
   Skipping linting
   Checking validity of types ...
   Collecting page data ...
   Generating static pages (0/5) ...
 ✓ Generating static pages (5/5)
   Finalizing page optimization ...
   Collecting build traces ...

Route (app)                                 Size  First Load JS
┌ ○ /                                      168 B         106 kB
├ ○ /_not-found                            995 B         103 kB
├ ƒ /[province]                            168 B         106 kB
└ ƒ /api/revalidate                        123 B         103 kB
+ First Load JS shared by all             102 kB
  ├ chunks/255-864ef5436c005440.js       46.3 kB
  ├ chunks/4bd1b696-21f374d1156f834a.js  54.2 kB
  └ other shared chunks (total)          1.84 kB


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

BUILD_EXIT_CODE=0
```
