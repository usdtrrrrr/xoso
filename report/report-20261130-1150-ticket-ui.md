# Ticket Checker UI (`app/do-ve-so/page.tsx`) Implementation & Verification Report

- **Generated (UTC)**: `2026-11-30 11:50 UTC`
- **Scope**:
  1. Add server-rendered ticket checker page `app/do-ve-so/page.tsx` with a plain HTML GET form (`?ve=&ngay=&dai=`), zero client JS, and zero persistence.
  2. Default `ngay` to today in `Asia/Ho_Chi_Minh`; populate `dai` options strictly from that date's XSMN weekday lineup (`schedule.ts`).
  3. Reject with clear Vietnamese messages:
     - province not in that date's scheduled lineup,
     - future or unstored date,
     - malformed ticket (anything other than 6 digits).
  4. Load only that province-date's rows via `lib/results/` loader (never `getAll()`) and run `checkTicket(ticket6, rows)`; display every matched prize or `"chưa trúng"`.
  5. Always display the notice that consolation prizes (*giải phụ đặc biệt*, *giải khuyến khích*) are not included and results must be verified with the issuing lottery company.
  6. Use semantic theme tokens only (zero hard-coded `teal-*` / `slate-*`), add a header link in `SiteHeader.tsx`, keep every file strictly under 200 lines.
  7. Verify with `next start` + `curl`:
     - DB winner (`TP.HCM`, `2026-11-28`, `992693`)
     - G8-only (`TP.HCM`, `2026-11-28`, `000016`)
     - Non-winner (`TP.HCM`, `2026-11-28`, `000000`)
     - 5-digit ticket (`TP.HCM`, `2026-11-28`, `99269`)
     - Province not in lineup (e.g., `Đồng Tháp` on Saturday `2026-11-28`)
  8. Run `npm run build` and append verbatim outputs per step.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked (`***`).

---

## Step 1 — Line Counts (`wc -l`) & Theme/Client Checks

```text
   22 lib/results/province-date.ts
   15 lib/results/index.ts
  166 app/do-ve-so/page.tsx
   99 app/do-ve-so/query-helpers.ts
   91 app/_components/SiteHeader.tsx
  123 app/_components/TicketCheckerForm.tsx
  155 app/_components/TicketResultCard.tsx
   24 app/_components/TicketNotice.tsx
  695 total

=== GREP HARD-CODED COLORS UNDER app/ ===
(0 matches)

=== GREP use client UNDER do-ve-so & Ticket* ===
(0 matches — zero client JS)
```

All files are strictly under 200 lines, use semantic theme tokens only, and include zero client JS.

## Step 2 — Verbatim `next start` + `curl` Verification

```text
[1. DB winner] GET /do-ve-so?ve=992693&ngay=2026-11-28&dai=tp-hcm -> HTTP 200 | result=winner | notice=true | headerLink=true
  message: Chúc mừng! Vé 992693 trúng 1 giải — đài TP.HCM ( Thứ Bảy , 28/11/2026 ): Giải Đặc Biệt .
  matched-prizes: DB

[2. G8-only] GET /do-ve-so?ve=000016&ngay=2026-11-28&dai=tp-hcm -> HTTP 200 | result=winner | notice=true | headerLink=true
  message: Chúc mừng! Vé 000016 trúng 1 giải — đài TP.HCM ( Thứ Bảy , 28/11/2026 ): Giải Tám .
  matched-prizes: G8

[3. Non-winner] GET /do-ve-so?ve=000000&ngay=2026-11-28&dai=tp-hcm -> HTTP 200 | result=no-match | notice=true | headerLink=true
  message: Vé 000000 chưa trúng các giải chính của đài TP.HCM ( Thứ Bảy , 28/11/2026 ).

[4. 5-digit ticket] GET /do-ve-so?ve=99269&ngay=2026-11-28&dai=tp-hcm -> HTTP 200 | result=error | notice=true | headerLink=true
  message: Số vé "99269" không hợp lệ. Vui lòng nhập đúng 6 chữ số (từ 000000 đến 999999).

[5. Province not in lineup] GET /do-ve-so?ve=992693&ngay=2026-11-28&dai=dong-thap -> HTTP 200 | result=error | notice=true | headerLink=true
  message: Đài Đồng Tháp không thuộc lịch mở thưởng Thứ Bảy (28/11/2026). Các đài quay ngày này gồm: TP.HCM, Long An, Bình Phước, Hậu Giang.

[6. Future date] GET /do-ve-so?ve=992693&ngay=2026-12-05&dai=tp-hcm -> HTTP 200 | result=error | notice=true | headerLink=true
  message: Ngày 05/12/2026 là ngày trong tương lai, chưa có kỳ mở thưởng để dò vé.

[7. Unstored date] GET /do-ve-so?ve=992693&ngay=2020-01-04&dai=tp-hcm -> HTTP 200 | result=error | notice=true | headerLink=true
  message: Chưa có dữ liệu kết quả lưu trữ cho đài TP.HCM ngày 04/01/2020.
```

## Step 3 — Verbatim `npm run build` Output

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 9.3s
   Skipping linting
   Checking validity of types ...
   Collecting page data ...
   Generating static pages (0/4) ...
 ✓ Generating static pages (4/4)
   Finalizing page optimization ...
   Collecting build traces ...

Route (app)                                 Size  First Load JS
┌ ƒ /                                      342 B         106 kB
├ ○ /_not-found                            995 B         103 kB
├ ƒ /[province]                            172 B         106 kB
├ ƒ /api/revalidate                        123 B         103 kB
├ ƒ /do-ve-so                              172 B         106 kB
└ ƒ /ket-qua/[day]                         172 B         106 kB
+ First Load JS shared by all             102 kB
  ├ chunks/255-864ef5436c005440.js       46.3 kB
  ├ chunks/4bd1b696-21f374d1156f834a.js  54.2 kB
  └ other shared chunks (total)          1.84 kB


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

## Step 4 — Real File Tree (`app/do-ve-so/`, `app/_components/`, `lib/results/`, `lib/ticket/`)

```text
app/do-ve-so/
  page.tsx
  query-helpers.ts
app/_components/
  AutoRefresh.tsx
  DigitBarChart.tsx
  DrawDateNav.tsx
  LotoGanTable.tsx
  LotoHeatmap.tsx
  RandomnessNotice.tsx
  RangeSwitch.tsx
  SiteHeader.tsx
  SpecialPrizePanel.tsx
  TicketCheckerForm.tsx
  TicketNotice.tsx
  TicketResultCard.tsx
  TodayResults.tsx
  WeekdayDirectory.tsx
  WeekdayResultsTable.tsx
  WeekdayTabs.tsx
lib/results/
  index.ts
  loader.ts
  province-date.ts
  status.ts
  types.ts
lib/ticket/
  check-ticket.ts
  index.ts
  types.ts
```
