# Results-by-Weekday UI Pages Report (`/ket-qua/[day]`)

- **Generated (UTC)**: `2026-11-30 11:14 UTC`
- **Scope**:
  1. Add `app/ket-qua/[day]/page.tsx` with slugs `thu-2`..`thu-7` and `chu-nhat` (all other slugs return `404` via `notFound()`).
  2. Using `lib/scraper/schedule.ts`, load each lineup province individually via the cached repository (`repository.query({ province })` in parallel — never `getAll()`).
  3. Display the latest stored draw date (or `?date=YYYY-MM-DD` for any stored date of that weekday) as a mobile-first results table: lineup provinces as columns, prizes `G8` through `DB` (9 rows) as rows, all prize numbers listed, with previous/next stored-date links and weekday tabs.
  4. Link directly from the home page weekday groups (`app/_components/WeekdayDirectory.tsx`). Server Components only, one component per file under `app/_components/`, every file strictly under 200 lines.
  5. Verify via `npm run build` and `next start`: `curl /ket-qua/thu-7`, `/ket-qua/thu-7?date=2026-11-21`, and `/ket-qua/xyz` (404); record prize row count (`9`), province columns (`4`), DB row text, and verbatim build output.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked and never logged.

---

## Step 1: Files Created / Updated, Constraints & Line Counts (`wc -l`)

Confirmed zero `'use client'` directives under `app/` (`NO_USE_CLIENT_IN_APP`), zero `getAll()` calls under `app/ket-qua/` (`NO_GETALL_IN_KET_QUA`), one component per file under `app/_components/`, and every file strictly under 200 lines:

- **Updated**: `lib/provinces.ts` (113 lines) — added weekday slugs (`thu-2`..`thu-7`, `chu-nhat`) and `getWeekdayGroupBySlug()`.
- **Updated**: `app/_components/WeekdayDirectory.tsx` (66 lines) — linked each home page weekday group header directly to `/ket-qua/[day]`.
- **Updated**: `app/_components/SiteHeader.tsx` (83 lines) — added top-bar link to results-by-weekday pages.
- **New**: `app/_components/WeekdayTabs.tsx` (35 lines) — weekday tab bar (`thu-2`..`chu-nhat`).
- **New**: `app/_components/DrawDateNav.tsx` (82 lines) — selected Vietnamese date display with previous/next stored-date navigation links.
- **New**: `app/_components/WeekdayResultsTable.tsx` (146 lines) — mobile-first XSMN results table with lineup provinces as columns and prizes `G8` through `DB` (9 rows) with all numbers listed.
- **New**: `app/ket-qua/[day]/page.tsx` (186 lines) — Server Component validating weekday slug (`notFound()` for invalid slugs), loading each lineup province individually via cached `getDrawRepository().query({ province })` in parallel (never `getAll()`), supporting `?date=YYYY-MM-DD` and previous/next stored weekday dates.
- **New**: `app/ket-qua/[day]/not-found.tsx` (33 lines) — Vietnamese 404 page for invalid weekday slugs.

```text
NO_USE_CLIENT_IN_APP
NO_GETALL_IN_KET_QUA
  113 lib/provinces.ts
   66 app/_components/WeekdayDirectory.tsx
   83 app/_components/SiteHeader.tsx
   35 app/_components/WeekdayTabs.tsx
   82 app/_components/DrawDateNav.tsx
  146 app/_components/WeekdayResultsTable.tsx
  186 app/ket-qua/[day]/page.tsx
   33 app/ket-qua/[day]/not-found.tsx
  744 total
```

### Real File Tree (`app/ket-qua/` & `app/_components/`)

```text
app/_components/DigitBarChart.tsx
app/_components/DrawDateNav.tsx
app/_components/LotoGanTable.tsx
app/_components/LotoHeatmap.tsx
app/_components/RandomnessNotice.tsx
app/_components/RangeSwitch.tsx
app/_components/SiteHeader.tsx
app/_components/SpecialPrizePanel.tsx
app/_components/WeekdayDirectory.tsx
app/_components/WeekdayResultsTable.tsx
app/_components/WeekdayTabs.tsx
app/ket-qua/[day]/not-found.tsx
app/ket-qua/[day]/page.tsx
```

---

## Step 2: `next start` Verification (`logs/ui-results-verify.log`)

```text
GET / -> HTTP 200 | weekdayLinks=7 [/ket-qua/thu-7, /ket-qua/thu-2, /ket-qua/thu-3, /ket-qua/thu-4, /ket-qua/thu-5, /ket-qua/thu-6, /ket-qua/chu-nhat]

=== 1. GET /ket-qua/thu-7 (latest Saturday) ===
HTTP 200 (3792.9 ms)
prizeRowCount=9
provinceColCount=4 [TP.HCM (tp-hcm), Long An (long-an), Bình Phước (binh-phuoc), Hậu Giang (hau-giang)]
dbRowText=Đặc Biệt | 992693 | 762287 | 763246 | 750118
prevHref=/ket-qua/thu-7?date=2026-11-21 | nextHref=none

=== 2. GET /ket-qua/thu-7?date=2026-11-21 ===
HTTP 200 (71.1 ms, cached)
prizeRowCount=9
provinceColCount=4 [TP.HCM (tp-hcm), Long An (long-an), Bình Phước (binh-phuoc), Hậu Giang (hau-giang)]
dbRowText=Đặc Biệt | 274025 | 649302 | 025502 | 368118
prevHref=/ket-qua/thu-7?date=2026-11-14 | nextHref=/ket-qua/thu-7?date=2026-11-28

=== 3. GET /ket-qua/xyz ===
HTTP 404
```

---

## Step 3: Production Build (`NODE_ENV=production npm run build`, `logs/ui-results-build.log`)

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 4.0s
   Skipping linting
   Checking validity of types ...
   Collecting page data ...
   Generating static pages (0/5) ...
 ✓ Generating static pages (5/5)
   Finalizing page optimization ...
   Collecting build traces ...

Route (app)                                 Size  First Load JS
┌ ○ /                                      173 B         106 kB
├ ○ /_not-found                            995 B         103 kB
├ ƒ /[province]                            173 B         106 kB
├ ƒ /api/revalidate                        123 B         103 kB
└ ƒ /ket-qua/[day]                         173 B         106 kB
+ First Load JS shared by all             102 kB
  ├ chunks/255-864ef5436c005440.js       46.3 kB
  ├ chunks/4bd1b696-21f374d1156f834a.js  54.2 kB
  └ other shared chunks (total)          1.84 kB


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

BUILD_EXIT_CODE=0
```
