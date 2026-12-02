# Forgiving Ticket Checker (2–6 Ending Digits, Partial Prizes & Soft Hints) Report

- **Generated (UTC)**: `2026-12-02 06:08 UTC`
- **Scope**:
  1. Strip spaces and dashes from ticket input; treat 2–6 digits as the ending digits of the ticket.
  2. Update `checkTicket` and its types (`lib/ticket/`) to compare only prizes with `digitLength <= inputLength` (2d: G8, 3d: G8–G7, 4d: G8–G5, 5d: G8–G1, 6d: G8–DB) and return `uncheckedPrizes`.
  3. Update `TicketResultCard`, `TicketUncheckedNotice`, `TicketCheckerForm`, `query-helpers`, `evaluate-ticket`, and `app/do-ve-so/page.tsx` (keeping every file strictly under 200 lines).
  4. List unchecked prizes clearly (e.g., `"Cần đủ 6 chữ số để dò Giải Đặc Biệt"`), show a soft hint (not an error card) for 0–1 digits, letters, or > 6 digits, and show nothing on an empty form.
  5. Verify with `scripts/verify-ticket.ts` and `next start` + `curl` on TP.HCM `2026-11-28` for: `12342`, `16`, `252`, `5512`, `12952`, `"992 693"`, `6`, `99a`, `1234567`, and empty.
  6. Run `npm run build` and append all verbatim outputs.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked (`***`).

---

## 1. Files Modified / Created & Line-Count Check (`< 200` lines)

```text
   65 lib/ticket/types.ts
   90 lib/ticket/parse-ticket.ts
  123 lib/ticket/check-ticket.ts
   20 lib/ticket/index.ts
  123 app/do-ve-so/query-helpers.ts
  102 app/do-ve-so/evaluate-ticket.ts
   81 app/do-ve-so/page.tsx
   81 app/_components/TicketUncheckedNotice.tsx
  183 app/_components/TicketResultCard.tsx
  123 app/_components/TicketCheckerForm.tsx
  192 scripts/verify-ticket.ts
 1183 total
```

## 2. Script Verification (`npx tsx scripts/verify-ticket.ts`, TP.HCM `2026-11-28`)

```text
[verify-ticket] target=script.google.com/macros/s/***/exec | token=*** | province=TP.HCM | date=2026-11-28

=== STORED ROWS USED (TP.HCM 2026-11-28, total=18) ===
  2026-11-28  TP.HCM  G8#1  16 (2d)
  2026-11-28  TP.HCM  G7#1  252 (3d)
  2026-11-28  TP.HCM  G6#1  5512 (4d)
  2026-11-28  TP.HCM  G6#2  7825 (4d)
  2026-11-28  TP.HCM  G6#3  5873 (4d)
  2026-11-28  TP.HCM  G5#1  4530 (4d)
  2026-11-28  TP.HCM  G4#1  07039 (5d)
  2026-11-28  TP.HCM  G4#2  78143 (5d)
  2026-11-28  TP.HCM  G4#3  88710 (5d)
  2026-11-28  TP.HCM  G4#4  48209 (5d)
  2026-11-28  TP.HCM  G4#5  82254 (5d)
  2026-11-28  TP.HCM  G4#6  11005 (5d)
  2026-11-28  TP.HCM  G4#7  53583 (5d)
  2026-11-28  TP.HCM  G3#1  61008 (5d)
  2026-11-28  TP.HCM  G3#2  09013 (5d)
  2026-11-28  TP.HCM  G2#1  12952 (5d)
  2026-11-28  TP.HCM  G1#1  26903 (5d)
  2026-11-28  TP.HCM  DB#1  992693 (6d)

=== FORGIVING CHECK RESULTS (2..6 DIGITS, SPACES/DASHES STRIPPED) ===
  input="12342"   -> digits=12342  (5d) | rowsChecked=17 | isWinner=false | matches=[none] | unchecked=[DB(6d)]
  input="16"      -> digits=16     (2d) | rowsChecked= 1 | isWinner=true  | matches=[G8(16)] | unchecked=[G7(3d), G6(4d), G5(4d), G4(5d), G3(5d), G2(5d), G1(5d), DB(6d)]
  input="252"     -> digits=252    (3d) | rowsChecked= 2 | isWinner=true  | matches=[G7(252)] | unchecked=[G6(4d), G5(4d), G4(5d), G3(5d), G2(5d), G1(5d), DB(6d)]
  input="5512"    -> digits=5512   (4d) | rowsChecked= 6 | isWinner=true  | matches=[G6(5512)] | unchecked=[G4(5d), G3(5d), G2(5d), G1(5d), DB(6d)]
  input="12952"   -> digits=12952  (5d) | rowsChecked=17 | isWinner=true  | matches=[G2(12952)] | unchecked=[DB(6d)]
  input="992 693" -> digits=992693 (6d) | rowsChecked=18 | isWinner=true  | matches=[DB(992693)] | unchecked=[none]
  input="992-693" -> digits=992693 (6d) | rowsChecked=18 | isWinner=true  | matches=[DB(992693)] | unchecked=[none]

=== SOFT HINT / EMPTY CASES ===
  input="6"       -> issue=too_short | ui=Vui lòng nhập ít nhất 2 chữ số cuối (từ 2 đến 6 chữ số) để dò vé — bạn mới nhập "6" (1 chữ số).
  input="99a"     -> issue=non_digit | ui=Số vé chỉ gồm chữ số 0–9 (có thể ngăn cách bằng khoảng trắng hoặc dấu gạch ngang). Vui lòng bỏ ký tự chữ hoặc ký hiệu trong "99a".
  input="1234567" -> issue=too_long  | ui=Vé số Miền Nam chỉ có tối đa 6 chữ số (bạn đã nhập 7 chữ số: "1234567"). Vui lòng nhập từ 2 đến 6 chữ số cuối.
  input=""        -> issue=empty     | ui=(idle — empty form shows nothing)

[verify-ticket] ALL ASSERTIONS PASSED.
```

## 3. Production `next start` + `curl` Verification (TP.HCM `2026-11-28`)

```text
=== CURL VERIFICATION ON TP.HCM 2026-11-28 ===
[12342] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve=12342 -> HTTP 200 | state=no-match
  message:   Dãy 5 số cuối 12342 chưa trúng các giải đã dò (Giải Tám đến Giải Nhất) của đài TP.HCM ( Thứ Bảy , 28/11/2026 ).
  unchecked: Cần đủ 6 chữ số để dò Giải Đặc Biệt .
[16] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve=16 -> HTTP 200 | state=winner
  message:   Chúc mừng! Dãy 2 số cuối 16 trúng 1 giải — đài TP.HCM ( Thứ Bảy , 28/11/2026 ): Giải Tám .
  unchecked: Chưa đủ chữ số để dò hết các giải: Cần đủ 3 chữ số để dò Giải Bảy . Cần đủ 4 chữ số để dò Giải Sáu, Giải Năm . Cần đủ 5 chữ số để dò Giải Tư, Giải Ba, Giải Nhì, Giải Nhất . Cần đủ 6 chữ số để dò Giải Đặc Biệt .
[252] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve=252 -> HTTP 200 | state=winner
  message:   Chúc mừng! Dãy 3 số cuối 252 trúng 1 giải — đài TP.HCM ( Thứ Bảy , 28/11/2026 ): Giải Bảy .
  unchecked: Chưa đủ chữ số để dò hết các giải: Cần đủ 4 chữ số để dò Giải Sáu, Giải Năm . Cần đủ 5 chữ số để dò Giải Tư, Giải Ba, Giải Nhì, Giải Nhất . Cần đủ 6 chữ số để dò Giải Đặc Biệt .
[5512] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve=5512 -> HTTP 200 | state=winner
  message:   Chúc mừng! Dãy 4 số cuối 5512 trúng 1 giải — đài TP.HCM ( Thứ Bảy , 28/11/2026 ): Giải Sáu .
  unchecked: Chưa đủ chữ số để dò hết các giải: Cần đủ 5 chữ số để dò Giải Tư, Giải Ba, Giải Nhì, Giải Nhất . Cần đủ 6 chữ số để dò Giải Đặc Biệt .
[12952] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve=12952 -> HTTP 200 | state=winner
  message:   Chúc mừng! Dãy 5 số cuối 12952 trúng 1 giải — đài TP.HCM ( Thứ Bảy , 28/11/2026 ): Giải Nhì .
  unchecked: Cần đủ 6 chữ số để dò Giải Đặc Biệt .
["992 693"] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve=992%20693 -> HTTP 200 | state=winner
  message:   Chúc mừng! Vé 992693 trúng 1 giải — đài TP.HCM ( Thứ Bảy , 28/11/2026 ): Giải Đặc Biệt .
  unchecked: (all prizes checked)
[6] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve=6 -> HTTP 200 | state=hint
  message:   Vui lòng nhập ít nhất 2 chữ số cuối (từ 2 đến 6 chữ số) để dò vé — bạn mới nhập "6" (1 chữ số).
[99a] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve=99a -> HTTP 200 | state=hint
  message:   Số vé chỉ gồm chữ số 0–9 (có thể ngăn cách bằng khoảng trắng hoặc dấu gạch ngang). Vui lòng bỏ ký tự chữ hoặc ký hiệu trong "99a".
[1234567] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve=1234567 -> HTTP 200 | state=hint
  message:   Vé số Miền Nam chỉ có tối đa 6 chữ số (bạn đã nhập 7 chữ số: "1234567"). Vui lòng nhập từ 2 đến 6 chữ số cuối.
[empty (?ve=)] GET /do-ve-so?ngay=2026-11-28&dai=tp-hcm&ve= -> HTTP 200 | state=none (idle)
  message:   (nothing shown)
[empty (bare /do-ve-so)] GET /do-ve-so -> HTTP 200 | state=none (idle)
  message:   (nothing shown)
```

## 4. `npm run build` Verbatim Output

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 9.6s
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
┌ ƒ /                                      342 B         106 kB
├ ○ /_not-found                            995 B         103 kB
├ ƒ /[province]                            172 B         106 kB
├ ƒ /api/revalidate                        131 B         103 kB
├ ƒ /do-ve-so                              172 B         106 kB
├ ƒ /ket-qua/[day]                         172 B         106 kB
├ ƒ /robots.txt                            131 B         103 kB
└ ƒ /sitemap.xml                           131 B         103 kB
+ First Load JS shared by all             102 kB
  ├ chunks/255-864ef5436c005440.js       46.3 kB
  ├ chunks/4bd1b696-21f374d1156f834a.js  54.2 kB
  └ other shared chunks (total)          1.84 kB

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
BUILD_EXIT=0
```

## 5. Relevant File Tree

```text
app/
  _components/
    TicketCheckerForm.tsx
    TicketNotice.tsx
    TicketResultCard.tsx
    TicketUncheckedNotice.tsx
  do-ve-so/
    evaluate-ticket.ts
    page.tsx
    query-helpers.ts
lib/
  ticket/
    check-ticket.ts
    draw-clock.ts
    index.ts
    parse-ticket.ts
    types.ts
scripts/
  verify-ticket.ts
```
