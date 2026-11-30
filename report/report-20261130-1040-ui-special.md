# Special Prize UI Panel, Loto 42 Cross-Check & Verification Report

- **Generated (UTC)**: `2026-11-30 10:40 UTC`
- **Scope**:
  1. Create Server Component `app/_components/SpecialPrizePanel.tsx` (under 200 lines) displaying `specialPrizeStats` head (`0`–`9`), tail (`0`–`9`), and sum (`0`–`9`) bar charts, weekday filter via `?day=mon..sun` (plus all days), and latest 10 `DB` numbers with dates (Vietnamese labels, mobile-first).
  2. Integrate `SpecialPrizePanel` into `app/[province]/page.tsx` (preserving query params cleanly across `?range=` and `?day=`).
  3. Cross-check loto `42` on raw `TP.HCM` rows using a plain filter (`number.trim().endsWith('42')`, zero `lib/stats` usage) and compare with the rendered heatmap count on `/tp-hcm?range=all`.
  4. Verify via `npm run build` and `next start`: `curl /tp-hcm?day=sat`, record the first 3 DB rows and rendered head/tail/sum totals (expect `105` each), and append verbatim build output.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked and never logged.

---

## Step 1: Files Added / Updated, Server Component Check & Line Counts (`wc -l`)

Confirmed zero `'use client'` directives under `app/` (`NO_USE_CLIENT_IN_APP`). Every file is strictly under 200 lines (one component per file under `app/_components/`):

- **New**: `app/_components/SpecialPrizePanel.tsx` (184 lines) — Server Component displaying `specialPrizeStats` head/tail/sum (`0`–`9`) bar charts, weekday filter via `?day=mon..sun` (plus all days), and latest 10 `DB` draws with dates.
- **New**: `app/_components/DigitBarChart.tsx` (75 lines) — Server Component rendering one `0`–`9` horizontal bar group with SVG bars (no inline styles) and exact tabular counts.
- **Updated**: `app/_components/RangeSwitch.tsx` (64 lines) — preserves `?day=` when switching `?range=`.
- **Updated**: `app/[province]/page.tsx` (180 lines) — parses `?day=mon..sun`, computes `specialPrizeStats`, and renders `<SpecialPrizePanel />`.

```text
NO_USE_CLIENT_IN_APP
   75 app/_components/DigitBarChart.tsx
  184 app/_components/SpecialPrizePanel.tsx
   64 app/_components/RangeSwitch.tsx
  180 app/[province]/page.tsx
  503 total
```

### Real File Tree (`app/_components/` & `app/[province]/`)

```text
app/_components/DigitBarChart.tsx
app/_components/LotoGanTable.tsx
app/_components/LotoHeatmap.tsx
app/_components/RandomnessNotice.tsx
app/_components/RangeSwitch.tsx
app/_components/SiteHeader.tsx
app/_components/SpecialPrizePanel.tsx
app/_components/WeekdayDirectory.tsx
app/[province]/not-found.tsx
app/[province]/page.tsx
```

---

## Step 2: Loto `42` Cross-Check & `next start` `/tp-hcm?day=sat` Verification (`logs/ui-special-verify.log`)

```text
=== 1. LOTO 42 CROSS-CHECK (TP.HCM, NO lib/stats vs ?range=all HEATMAP) ===
target=script.google.com/macros/s/***/exec | token=***
rawTphcmRows=3762
plainFilterEndsWith42=64
heatmapRangeAllLoto42=64
match=true

=== 2. NEXT START VERIFICATION: GET /tp-hcm?day=sat ===
GET /tp-hcm?range=all -> HTTP 200
GET /tp-hcm?day=sat -> HTTP 200
dbRowCount=10
headTotal=105 (summedBars=105) [0:10 1:14 2:6 3:18 4:9 5:15 6:6 7:11 8:9 9:7]
tailTotal=105 (summedBars=105) [0:14 1:10 2:8 3:8 4:11 5:10 6:10 7:7 8:15 9:12]
sumTotal=105 (summedBars=105) [0:6 1:13 2:8 3:14 4:7 5:11 6:16 7:10 8:10 9:10]

=== FIRST 3 DB ROWS HTML (/tp-hcm?day=sat) ===
--- DB Row 1 ---
<tr data-db-row="true" data-date="2026-11-28" data-number="992693" class="transition-colors hover:bg-slate-50"><td class="py-2.5 pr-3 font-mono text-xs tabular-nums text-slate-600 sm:text-sm">28/11/2026</td><td class="px-3 py-2.5 font-mono text-sm font-bold tabular-nums text-slate-950">992693</td><td class="px-3 py-2.5 text-right font-mono text-sm font-semibold tabular-nums text-teal-800">93</td><td class="py-2.5 pl-3 text-right font-mono text-xs tabular-nums text-slate-700 sm:text-sm">9<!-- --> · <!-- -->3<!-- --> · <!-- -->2</td></tr>
--- DB Row 2 ---
<tr data-db-row="true" data-date="2026-11-21" data-number="274025" class="transition-colors hover:bg-slate-50"><td class="py-2.5 pr-3 font-mono text-xs tabular-nums text-slate-600 sm:text-sm">21/11/2026</td><td class="px-3 py-2.5 font-mono text-sm font-bold tabular-nums text-slate-950">274025</td><td class="px-3 py-2.5 text-right font-mono text-sm font-semibold tabular-nums text-teal-800">25</td><td class="py-2.5 pl-3 text-right font-mono text-xs tabular-nums text-slate-700 sm:text-sm">2<!-- --> · <!-- -->5<!-- --> · <!-- -->7</td></tr>
--- DB Row 3 ---
<tr data-db-row="true" data-date="2026-11-14" data-number="210949" class="transition-colors hover:bg-slate-50"><td class="py-2.5 pr-3 font-mono text-xs tabular-nums text-slate-600 sm:text-sm">14/11/2026</td><td class="px-3 py-2.5 font-mono text-sm font-bold tabular-nums text-slate-950">210949</td><td class="px-3 py-2.5 text-right font-mono text-sm font-semibold tabular-nums text-teal-800">49</td><td class="py-2.5 pl-3 text-right font-mono text-xs tabular-nums text-slate-700 sm:text-sm">4<!-- --> · <!-- -->9<!-- --> · <!-- -->3</td></tr>
```

---

## Step 3: Production Build (`NODE_ENV=production npm run build`, `logs/ui-special-build.log`)

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 4.1s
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
