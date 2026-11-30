# Special Prize (`DB`) Stats Implementation & Verification Report

- **Generated (UTC)**: `2026-11-30 08:53 UTC`
- **Scope**:
  1. Add pure `lib/stats/special-prize.ts` (under 200 lines, exported via `lib/stats/index.ts`) analyzing only `prize === 'DB'` entries using the last two digits: `head = tens digit`, `tail = units digit`, `sum = (head + tail) mod 10`.
  2. Implement `specialPrizeStats(entries, { province?, weekday?, lastDraws? })` returning counts for `head` `0`–`9`, `tail` `0`–`9`, `sum` `0`–`9`, 2-digit counts `00`–`99`, and the latest 10 `DB` numbers with dates.
  3. Extend `scripts/verify-stats.ts` to run `specialPrizeStats` on `TP.HCM`, assert that `head`, `tail`, and `sum` totals each equal the number of `DB` draws (and `00`–`99` total equals `DB` draws), and print a Monday-only run versus a Saturday-only run.
  4. Run `npm run build` and append verbatim masked outputs per step.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked (`***` / `script.google.com/macros/s/***/exec`) and never logged.

---

## Step 1: Files Added / Updated & Line Counts (`wc -l`)

All modules are pure (zero I/O), strictly typed (no `any`), exported via `lib/stats/index.ts`, and strictly under 200 lines:

- **New**: `lib/stats/special-prize.ts` — pure `specialPrizeStats(entries, { province?, weekday?, lastDraws? })` analyzing only `prize === 'DB'` entries using the last two digits (`head = tens`, `tail = units`, `sum = (head + tail) mod 10`), returning `head` (`0`–`9`), `tail` (`0`–`9`), `sum` (`0`–`9`), `twoDigit` (`00`–`99`), and `latest` (latest 10 DB numbers with dates).
- **Updated**: `lib/stats/types.ts` & `lib/stats/index.ts` — added and barrel-exported `specialPrizeStats` and its types (`SpecialPrizeOptions`, `SpecialPrizeDraw`, `SpecialPrizeResult`, `StatsWeekdayFilter`, `StatsWeekdayIndex`, `StatsWeekdayName`).
- **Updated**: `scripts/verify-stats.ts` — extended to run `specialPrizeStats` on `TP.HCM` (all, Monday-only, and Saturday-only), asserting every histogram (`head`, `tail`, `sum`, `twoDigit`) totals the DB draw count and `Mon + Sat === All`.

```text
   26 lib/stats/index.ts
   67 lib/stats/loto-frequency.ts
   79 lib/stats/loto-gan.ts
   73 lib/stats/loto-helpers.ts
  160 lib/stats/special-prize.ts
  108 lib/stats/types.ts
  169 scripts/verify-stats.ts
  682 total
```

### Real File Tree (`lib/stats/` & `scripts/verify-stats.ts`)

```text
lib/stats/index.ts
lib/stats/loto-frequency.ts
lib/stats/loto-gan.ts
lib/stats/loto-helpers.ts
lib/stats/special-prize.ts
lib/stats/types.ts
scripts/verify-stats.ts
```

---

## Step 2: Verification Run (`npx tsx scripts/verify-stats.ts`, `logs/verify-special.log`)

```text
[verify-stats] target=script.google.com/macros/s/***/exec | token=*** | province=TP.HCM
[verify-stats] loadedRows=3762 | drawsCounted=209 | window=2024-11-30..2026-11-28

=== ASSERTIONS ===
  PASS: totalFrequency(all) = 3762 === 18 x 209 (3762)
  PASS: totalFrequency(lastDraws=30) = 540 === 18 x 30 (540)
  PASS: 100 loto buckets (00-99) verified; longestGap >= drawsSinceLast for all 100 numbers
  PASS: specialPrize(all) head/tail/sum/twoDigit each total 209 DB draws
  PASS: specialPrize(Mon) totals 104 DB draws; specialPrize(Sat) totals 105 DB draws (Mon+Sat=209)

=== TOP 10 MOST FREQUENT (TP.HCM, 209 draws) ===
  # 1  loto=42  count= 64  lastSeen=2026-11-07
  # 2  loto=52  count= 53  lastSeen=2026-11-28
  # 3  loto=22  count= 50  lastSeen=2026-11-16
  # 4  loto=69  count= 49  lastSeen=2026-11-14
  # 5  loto=94  count= 48  lastSeen=2026-08-24
  # 6  loto=64  count= 47  lastSeen=2026-09-07
  # 7  loto=76  count= 46  lastSeen=2026-11-09
  # 8  loto=16  count= 45  lastSeen=2026-11-28
  # 9  loto=58  count= 45  lastSeen=2026-11-07
  #10  loto=81  count= 45  lastSeen=2026-11-23

=== TOP 10 LOTO GAN (TP.HCM, 209 draws) ===
  # 1  loto=41  drawsSinceLast=31  longestGap=31  lastSeen=2026-08-10
  # 2  loto=94  drawsSinceLast=27  longestGap=27  lastSeen=2026-08-24
  # 3  loto=04  drawsSinceLast=24  longestGap=24  lastSeen=2026-09-05
  # 4  loto=64  drawsSinceLast=23  longestGap=23  lastSeen=2026-09-07
  # 5  loto=45  drawsSinceLast=20  longestGap=41  lastSeen=2026-09-19
  # 6  loto=44  drawsSinceLast=20  longestGap=20  lastSeen=2026-09-19
  # 7  loto=15  drawsSinceLast=18  longestGap=36  lastSeen=2026-09-26
  # 8  loto=01  drawsSinceLast=18  longestGap=18  lastSeen=2026-09-26
  # 9  loto=57  drawsSinceLast=16  longestGap=21  lastSeen=2026-10-03
  #10  loto=71  drawsSinceLast=16  longestGap=16  lastSeen=2026-10-03

=== SPECIAL PRIZE DB — ALL (TP.HCM) ===
  draws=209 | window=2024-11-30..2026-11-28 | top5(00-99)=30(7), 22(6), 54(5), 72(5), 78(5)
  head(0-9): 0:18  1:22  2:25  3:28  4:18  5:21  6:18  7:25  8:15  9:19
  tail(0-9): 0:22  1:18  2:20  3:18  4:26  5:18  6:21  7:16  8:24  9:26
  sum (0-9): 0:13  1:19  2:13  3:26  4:21  5:24  6:25  7:23  8:16  9:29
  latest 10 DB:
    # 1  2026-11-28  DB=992693  loto=93 (head=9, tail=3, sum=2)
    # 2  2026-11-23  DB=321463  loto=63 (head=6, tail=3, sum=9)
    # 3  2026-11-21  DB=274025  loto=25 (head=2, tail=5, sum=7)
    # 4  2026-11-16  DB=733823  loto=23 (head=2, tail=3, sum=5)
    # 5  2026-11-14  DB=210949  loto=49 (head=4, tail=9, sum=3)
    # 6  2026-11-09  DB=921440  loto=40 (head=4, tail=0, sum=4)
    # 7  2026-11-07  DB=274588  loto=88 (head=8, tail=8, sum=6)
    # 8  2026-11-02  DB=247230  loto=30 (head=3, tail=0, sum=3)
    # 9  2026-10-31  DB=897978  loto=78 (head=7, tail=8, sum=5)
    #10  2026-10-26  DB=472899  loto=99 (head=9, tail=9, sum=8)

=== SPECIAL PRIZE DB — MONDAY ONLY (TP.HCM) ===
  draws=104 | window=2024-12-02..2026-11-23 | top5(00-99)=22(6), 23(4), 24(4), 30(4), 72(4)
  head(0-9): 0: 8  1: 8  2:19  3:10  4: 9  5: 6  6:12  7:14  8: 6  9:12
  tail(0-9): 0: 8  1: 8  2:12  3:10  4:15  5: 8  6:11  7: 9  8: 9  9:14
  sum (0-9): 0: 7  1: 6  2: 5  3:12  4:14  5:13  6: 9  7:13  8: 6  9:19
  latest 10 DB:
    # 1  2026-11-23  DB=321463  loto=63 (head=6, tail=3, sum=9)
    # 2  2026-11-16  DB=733823  loto=23 (head=2, tail=3, sum=5)
    # 3  2026-11-09  DB=921440  loto=40 (head=4, tail=0, sum=4)
    # 4  2026-11-02  DB=247230  loto=30 (head=3, tail=0, sum=3)
    # 5  2026-10-26  DB=472899  loto=99 (head=9, tail=9, sum=8)
    # 6  2026-10-19  DB=091891  loto=91 (head=9, tail=1, sum=0)
    # 7  2026-10-12  DB=290770  loto=70 (head=7, tail=0, sum=7)
    # 8  2026-10-05  DB=750136  loto=36 (head=3, tail=6, sum=9)
    # 9  2026-09-28  DB=760372  loto=72 (head=7, tail=2, sum=9)
    #10  2026-09-21  DB=016707  loto=07 (head=0, tail=7, sum=7)

=== SPECIAL PRIZE DB — SATURDAY ONLY (TP.HCM) ===
  draws=105 | window=2024-11-30..2026-11-28 | top5(00-99)=38(4), 10(3), 30(3), 36(3), 51(3)
  head(0-9): 0:10  1:14  2: 6  3:18  4: 9  5:15  6: 6  7:11  8: 9  9: 7
  tail(0-9): 0:14  1:10  2: 8  3: 8  4:11  5:10  6:10  7: 7  8:15  9:12
  sum (0-9): 0: 6  1:13  2: 8  3:14  4: 7  5:11  6:16  7:10  8:10  9:10
  latest 10 DB:
    # 1  2026-11-28  DB=992693  loto=93 (head=9, tail=3, sum=2)
    # 2  2026-11-21  DB=274025  loto=25 (head=2, tail=5, sum=7)
    # 3  2026-11-14  DB=210949  loto=49 (head=4, tail=9, sum=3)
    # 4  2026-11-07  DB=274588  loto=88 (head=8, tail=8, sum=6)
    # 5  2026-10-31  DB=897978  loto=78 (head=7, tail=8, sum=5)
    # 6  2026-10-24  DB=698440  loto=40 (head=4, tail=0, sum=4)
    # 7  2026-10-17  DB=590803  loto=03 (head=0, tail=3, sum=3)
    # 8  2026-10-10  DB=517827  loto=27 (head=2, tail=7, sum=9)
    # 9  2026-10-03  DB=660851  loto=51 (head=5, tail=1, sum=6)
    #10  2026-09-26  DB=584475  loto=75 (head=7, tail=5, sum=2)

EXIT_CODE=0
```

---

## Step 3: Production Build (`NODE_ENV=production npm run build`, `logs/special-build.log`)

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 3.7s
   Skipping linting
   Checking validity of types ...
   Collecting page data ...
   Generating static pages (0/5) ...
 ✓ Generating static pages (5/5)
   Finalizing page optimization ...
   Collecting build traces ...

Route (app)                                 Size  First Load JS
┌ ○ /                                      127 B         103 kB
├ ○ /_not-found                            995 B         103 kB
└ ƒ /api/revalidate                        127 B         103 kB
+ First Load JS shared by all             102 kB
  ├ chunks/255-864ef5436c005440.js       46.3 kB
  ├ chunks/4bd1b696-21f374d1156f834a.js  54.2 kB
  └ other shared chunks (total)          1.84 kB


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

BUILD_EXIT_CODE=0
```
