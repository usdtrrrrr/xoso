# 21-Province Statistics Picker Report

- **Generated (UTC)**: `2026-12-02 07:11 UTC`
- **Scope**:
  1. Add `lib/province-nav.ts` with Vietnamese-collated 21-province options (`Name (T2..CN)`) and range-preserving, weekday-guarded URL builders.
  2. Replace the TP.HCM-only home hero CTA with `HomeProvincePicker` (all 21 provinces + range selector + `"Xem thống kê"` action).
  3. Replace hardcoded `TP.HCM` / `Đồng Nai` quick links in `SiteHeader` with `ProvinceQuickSelect` (`variant="header"`).
  4. Add `ProvinceQuickSelect` (`variant="toolbar"`) alongside `RangeSwitch` on every `/[province]` statistics page, preserving the active draw range (`30`/`60`/`90`/`all`) when switching provinces.
  5. Keep every source file strictly under 200 lines and verify with `npm run build`, `eslint .`, and production `next start` checks across multiple provinces.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked (`***`).

---

## 1. Files Modified / Created & Line-Count Check (`< 200` lines)

```text
  127 lib/province-nav.ts
  103 app/_components/HomeProvincePicker.tsx
   93 app/_components/ProvinceQuickSelect.tsx
   95 app/_components/SiteHeader.tsx
   73 app/page.tsx
  159 app/[province]/page.tsx
  650 total
```

## 2. Unit Assertions & Multi-Province `next start` Verification

```text
[province-nav] 21 provinces sorted & range/day URL assertions PASSED.

=== MULTI-PROVINCE PICKER VERIFICATION ===
GET / -> HTTP 200 | h1="Kết quả hôm nay và thống kê 21 đài XSMN" | hero=true(21 opts) | header=true | toolbar=false(0 opts) | oldTpHcmCta=false
GET /dong-nai?range=30 -> HTTP 200 | h1="Thống kê đài Đồng Nai" | hero=false(0 opts) | header=true | toolbar=true(21 opts) | oldTpHcmCta=false
GET /can-tho?range=60 -> HTTP 200 | h1="Thống kê đài Cần Thơ" | hero=false(0 opts) | header=true | toolbar=true(21 opts) | oldTpHcmCta=false
GET /an-giang?range=90 -> HTTP 200 | h1="Thống kê đài An Giang" | hero=false(0 opts) | header=true | toolbar=true(21 opts) | oldTpHcmCta=false
GET /tp-hcm?range=30 -> HTTP 200 | h1="Thống kê đài TP.HCM" | hero=false(0 opts) | header=true | toolbar=true(21 opts) | oldTpHcmCta=false
```

## 3. `npm run build` Verbatim Output

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 7.6s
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
BUILD_EXIT=0
```

## 4. Relevant File Tree

```text
app/
  [province]/
    page.tsx
  _components/
    HomeProvincePicker.tsx
    ProvinceQuickSelect.tsx
    SiteHeader.tsx
  page.tsx
lib/
  province-nav.ts
```
