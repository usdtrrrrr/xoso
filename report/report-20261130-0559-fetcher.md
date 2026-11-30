# XSMN Stats — Live Fetcher Report (`xosodaiphat.com`)

- **Timestamp (UTC)**: `2026-11-30 05:59`
- **Report File**: `report/report-20261130-0559-fetcher.md`
- **Saved Fixture**: `tests/fixtures/xsmn-2026-11-29.html` (91,294 bytes)
- **Storage Writes**: None (read-only fetch & parse verification)

## Summary

1. **Inspected Live HTML (`xosodaiphat.com`)**:
   - Per-date URL pattern: `https://xosodaiphat.com/xsmn-DD-MM-YYYY.html` (discovered from `https://xosodaiphat.com/xsmn-xo-so-mien-nam.html`).
   - Result table selector: `table.table-xsmn`, with province headers in `thead tr th` (columns 1..N) and 9 prize rows in `tbody tr` (`G.8` through `G.1`, plus `G.ĐB` on 3-province days and `ĐB` on 4-province days).
   - Unpublished future dates render `<span class="loading-icon"></span>` with no digits, which cleanly parses to `[]`.
2. **Implemented Parser & Fetcher**:
   - `lib/scraper/parser.ts` (141 lines): `formatXosoDaiPhatUrl`, `extractLatestDrawDates`, `normalizeProvinceName` (normalizes `TPHCM` → `TP.HCM`), `parsePrizeCode` (`G.8`..`G.1`, `G.ĐB`/`ĐB` → `DB`), and `parseXsmnHtml` using `cheerio`.
   - `lib/scraper/fetcher.ts` (143 lines): `XosoDaiPhatFetcher` implementing `DrawSourceFetcher` with a browser-like `User-Agent`, 1s minimum delay between requests, 3 retries with exponential backoff, and per-date in-memory caching.
   - `scripts/verify-fetcher.ts` (174 lines): saves one live HTML fixture, checks offline re-parse parity, fetches the latest two completed draw dates, and asserts 18 rows and `[2,3,4,4,5,5,5,5,6]` digit lengths per province.

## Verbatim Assertion Output (`npx tsx scripts/verify-fetcher.ts`)

```text
SAVED FIXTURE tests/fixtures/xsmn-2026-11-29.html (91294 bytes)
PASS fixture offline re-parse parity (54 rows)
FETCHED 2026-11-29 (https://xosodaiphat.com/xsmn-29-11-2026.html) -> 54 total rows
PASS 2026-11-29 | Tiền Giang | rows=18 | digits=[2,3,4,4,5,5,5,5,6]
PASS 2026-11-29 | Kiên Giang | rows=18 | digits=[2,3,4,4,5,5,5,5,6]
PASS 2026-11-29 | Đà Lạt | rows=18 | digits=[2,3,4,4,5,5,5,5,6]
PASS fetchByProvinceAndDate("Tiền Giang", "2026-11-29") -> 18 rows
FETCHED 2026-11-28 (https://xosodaiphat.com/xsmn-28-11-2026.html) -> 72 total rows
PASS 2026-11-28 | TP.HCM | rows=18 | digits=[2,3,4,4,5,5,5,5,6]
PASS 2026-11-28 | Long An | rows=18 | digits=[2,3,4,4,5,5,5,5,6]
PASS 2026-11-28 | Bình Phước | rows=18 | digits=[2,3,4,4,5,5,5,5,6]
PASS 2026-11-28 | Hậu Giang | rows=18 | digits=[2,3,4,4,5,5,5,5,6]
PASS fetchByProvinceAndDate("TP.HCM", "2026-11-28") -> 18 rows

ALL ASSERTIONS PASSED.
```

## Sample Parsed Rows (One Province per Date)

### `2026-11-29` — `Tiền Giang` (18 rows)

```json
[
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G8", "position": 1, "number": "53" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G7", "position": 1, "number": "016" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G6", "position": 1, "number": "7771" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G6", "position": 2, "number": "2491" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G6", "position": 3, "number": "4075" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G5", "position": 1, "number": "1399" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G4", "position": 1, "number": "18749" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G4", "position": 2, "number": "31049" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G4", "position": 3, "number": "17530" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G4", "position": 4, "number": "47926" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G4", "position": 5, "number": "78313" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G4", "position": 6, "number": "04812" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G4", "position": 7, "number": "74608" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G3", "position": 1, "number": "37698" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G3", "position": 2, "number": "47997" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G2", "position": 1, "number": "26424" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "G1", "position": 1, "number": "80686" },
  { "date": "2026-11-29", "province": "Tiền Giang", "prize": "DB", "position": 1, "number": "947536" }
]
```

### `2026-11-28` — `TP.HCM` (18 rows)

```json
[
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G8", "position": 1, "number": "16" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G7", "position": 1, "number": "252" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G6", "position": 1, "number": "5512" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G6", "position": 2, "number": "7825" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G6", "position": 3, "number": "5873" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G5", "position": 1, "number": "4530" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G4", "position": 1, "number": "07039" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G4", "position": 2, "number": "78143" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G4", "position": 3, "number": "88710" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G4", "position": 4, "number": "48209" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G4", "position": 5, "number": "82254" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G4", "position": 6, "number": "11005" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G4", "position": 7, "number": "53583" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G3", "position": 1, "number": "61008" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G3", "position": 2, "number": "09013" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G2", "position": 1, "number": "12952" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "G1", "position": 1, "number": "26903" },
  { "date": "2026-11-28", "province": "TP.HCM", "prize": "DB", "position": 1, "number": "992693" }
]
```
