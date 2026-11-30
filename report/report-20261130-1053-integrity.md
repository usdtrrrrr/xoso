# Data Integrity & Source Audit Report

- **Generated (UTC)**: `2026-11-30 10:53 UTC`
- **Scope**:
  1. Create read-only `scripts/verify-integrity.ts` (raw `SheetsRepository`, strictly under 200 lines):
     - Check 1: Per province (across all 21 scheduled provinces), fingerprint each date by its sorted 18 numbers; fail if any two dates within a province share a fingerprint.
     - Check 2: List every `TP.HCM` row ending in `42`, with counts broken down by prize (`DB`, `G1`–`G8`) and by year.
     - Check 3: For `TP.HCM`, compute the binomial z-score of each loto `00`–`99` against expected `3762 / 100 = 37.62` (σ = `√(n · p · (1 - p))`, `p = 0.01`, `n = 3762`); print the 5 highest and 5 lowest.
     - Check 4: Audit-fetch 5 random stored dates from the source site (explicit read-only exception: zero writes, 5 dates only) and diff the live page numbers against stored Google Sheets rows.
  2. Run `scripts/verify-integrity.ts` and `npm run build`, appending verbatim masked output per step.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked (`***` / `script.google.com/macros/s/***/exec`) and never logged.

---

## Step 1: Script Added & Line Count (`wc -l`)

Created `scripts/verify-integrity.ts` (read-only against raw `SheetsRepository`, zero writes, strictly under 200 lines):

```text
178 scripts/verify-integrity.ts
```

---

## Step 2: Verbatim Integrity & Live Audit Output (`npx tsx scripts/verify-integrity.ts`, `logs/verify-integrity.log`)

```text
[verify-integrity] target=script.google.com/macros/s/***/exec | token=***
[verify-integrity] loadedRows=41311 | scheduledProvinces=21

=== 1. PER-PROVINCE SORTED-18 FINGERPRINT CHECK ===
  drawsFingerprinted=2295 | collisions=0

=== 2. TP.HCM ROWS ENDING IN "42" (total=64) ===
  byPrize: DB=2  G1=3  G2=5  G3=9  G4=23  G5=3  G6=12  G7=5  G8=2
  byYear : 2024=3  2025=35  2026=26
  rows:
     1. 2024-12-02  G4#4  46542
     2. 2024-12-09  G8#1  42
     3. 2024-12-28  G4#6  26742
     4. 2025-01-13  G4#7  84942
     5. 2025-01-27  G6#2  8442
     6. 2025-01-27  G8#1  42
     7. 2025-02-08  G4#7  70142
     8. 2025-02-10  G4#5  21942
     9. 2025-02-17  G6#3  5242
    10. 2025-02-22  G3#1  60542
    11. 2025-02-24  G6#3  0142
    12. 2025-03-15  G4#1  19742
    13. 2025-04-19  G7#1  842
    14. 2025-04-26  G1#1  43042
    15. 2025-05-17  G3#1  25242
    16. 2025-05-19  G6#3  2642
    17. 2025-06-07  G4#1  01542
    18. 2025-06-21  G3#1  13842
    19. 2025-06-30  G1#1  16942
    20. 2025-07-07  G4#1  45642
    21. 2025-07-12  DB#1  475742
    22. 2025-07-19  G3#2  85442
    23. 2025-08-02  G3#1  89942
    24. 2025-08-11  G3#2  96342
    25. 2025-08-18  G6#2  1642
    26. 2025-08-23  G3#1  85442
    27. 2025-09-08  G4#3  16142
    28. 2025-09-29  G4#6  07642
    29. 2025-10-20  G4#4  14642
    30. 2025-10-25  G2#1  60342
    31. 2025-10-27  G6#2  7642
    32. 2025-11-08  G4#2  51042
    33. 2025-11-08  G4#7  60642
    34. 2025-11-15  G2#1  30942
    35. 2025-12-06  G4#4  62442
    36. 2025-12-13  G2#1  98842
    37. 2025-12-15  G1#1  93742
    38. 2025-12-29  G6#1  2342
    39. 2026-01-19  G4#4  79342
    40. 2026-01-24  G4#6  69342
    41. 2026-02-07  G6#1  7942
    42. 2026-02-09  G4#7  90342
    43. 2026-02-14  G7#1  542
    44. 2026-02-16  G7#1  542
    45. 2026-03-16  G6#1  1142
    46. 2026-04-27  G2#1  50342
    47. 2026-05-09  G6#3  8442
    48. 2026-05-11  G5#1  2042
    49. 2026-05-18  G4#6  64442
    50. 2026-05-18  G7#1  142
    51. 2026-06-20  G4#2  24942
    52. 2026-07-04  DB#1  185542
    53. 2026-07-06  G5#1  5742
    54. 2026-07-18  G6#1  7042
    55. 2026-07-18  G7#1  342
    56. 2026-08-01  G6#1  3042
    57. 2026-08-29  G4#3  77842
    58. 2026-08-31  G4#6  16942
    59. 2026-08-31  G5#1  2342
    60. 2026-09-05  G3#2  64342
    61. 2026-09-19  G3#1  14942
    62. 2026-10-05  G2#1  10842
    63. 2026-10-26  G4#4  62142
    64. 2026-11-07  G4#5  75842

=== 3. TP.HCM LOTO 00-99 Z-SCORES (n=3762, expected=37.62, sigma=6.1028) ===
  00:-1.08 01:-0.10 02:-0.76 03:-0.10 04:-0.43 05:+0.88 06:-0.10 07:-0.10 08:+0.55 09:-0.59
  10:-1.58 11:-1.41 12:+0.88 13:+0.72 14:-0.10 15:-1.58 16:+1.21 17:+1.05 18:-0.27 19:+0.88
  20:-0.59 21:-0.27 22:+2.03 23:-0.76 24:-0.43 25:-0.76 26:-1.41 27:-1.25 28:+0.23 29:+0.72
  30:+0.88 31:+0.72 32:-0.10 33:+0.06 34:+0.23 35:+0.88 36:+0.06 37:+0.72 38:-0.59 39:-0.76
  40:-0.43 41:-0.92 42:+4.32 43:-1.08 44:-0.43 45:-0.92 46:+0.39 47:-0.59 48:-0.76 49:-1.25
  50:-1.25 51:-0.27 52:+2.52 53:+0.55 54:+0.72 55:-0.92 56:-0.10 57:-0.10 58:+1.21 59:-0.76
  60:-1.41 61:-0.59 62:+0.55 63:-0.27 64:+1.54 65:+0.88 66:-0.43 67:+0.88 68:-0.10 69:+1.86
  70:+0.23 71:+0.72 72:+0.39 73:+0.72 74:-1.25 75:-1.90 76:+1.37 77:-0.10 78:+0.23 79:-0.27
  80:+0.06 81:+1.21 82:-0.43 83:-0.76 84:-1.58 85:+1.05 86:+1.21 87:+1.05 88:-0.59 89:+1.05
  90:-0.10 91:+0.39 92:-2.07 93:+0.88 94:+1.70 95:+0.06 96:+0.06 97:-3.05 98:-1.41 99:+0.72
  Top 5 highest z-score:
    loto=42  count=64  z=+4.323
    loto=52  count=53  z=+2.520
    loto=22  count=50  z=+2.029
    loto=69  count=49  z=+1.865
    loto=94  count=48  z=+1.701
  Top 5 lowest z-score:
    loto=97  count=19  z=-3.051
    loto=92  count=25  z=-2.068
    loto=75  count=26  z=-1.904
    loto=10  count=28  z=-1.576
    loto=15  count=28  z=-1.576

=== 4. LIVE SOURCE AUDIT (5 RANDOM STORED DATES, READ-ONLY) ===
  2024-12-21: stored=72 live=72 diffs=0
    (0 diffs — exact match)
  2025-02-13: stored=54 live=54 diffs=0
    (0 diffs — exact match)
  2025-07-25: stored=54 live=54 diffs=0
    (0 diffs — exact match)
  2026-04-10: stored=54 live=54 diffs=0
    (0 diffs — exact match)
  2026-10-14: stored=54 live=54 diffs=0
    (0 diffs — exact match)

[verify-integrity] ALL CHECKS PASSED (0 collisions, 0 live audit diffs).

EXIT_CODE=0
```

---

## Step 3: Production Build (`NODE_ENV=production npm run build`, `logs/integrity-build.log`)

```text
> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 3.0s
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
