# XSMN Stats — Live Sheets Check Report (Run 4)

- **Timestamp (UTC)**: `2026-11-28 14:46`
- **Report File**: `report/report-20261128-1446-live-check4.md`
- **Target Shape**: `APPS_SCRIPT_URL=script.google.com/macros/s/***/exec`, `APPS_SCRIPT_TOKEN=***` (never printed or logged)

## Fixes & Changes Made

1. **Shared `.env.local` Override & Masked URL Shape (`lib/db/env.ts`, 159 lines)**:
   - Added `parseEnvFile`, `readEnvLocal`, `loadEnvLocalOverride`, and `resolveAppsScriptEnv` so `.env.local` overrides `process.env` consistently in `scripts/check-sheets.ts`, `lib/db/factory.ts`, and `lib/db/sheets-repository.ts`.
   - Added `formatMaskedUrlShape()` returning host plus structural path segments only (e.g., `script.google.com/macros/s/***/exec`) while replacing all IDs with `***` and stripping query parameters.
   - Moved `validateAppsScriptUrl()` into `lib/db/env.ts` to keep `lib/db/sheets-repository.ts` under the 200-line rule.
2. **Repository & Factory Wiring (`lib/db/factory.ts`, 27 lines; `lib/db/sheets-repository.ts`, 195 lines; `lib/db/index.ts`, 26 lines)**:
   - Wired `hasSheetsConfig()` and `SheetsRepository` to `resolveAppsScriptEnv()` so `.env.local` takes precedence over `process.env`.
   - After Run 1 revealed Google Sheets returns `position` as a string (`"1"`), added `normalizeDrawRow()` in `SheetsRepository.query()` to coerce `position` to a `number` and string fields to `string`.
3. **Diagnostic Script (`scripts/check-sheets.ts`, 80 lines)**:
   - Loads `.env.local` overriding `process.env`, logs only the masked URL shape (`script.google.com/macros/s/***/exec`) and `APPS_SCRIPT_TOKEN=***`, prints every raw masked JSON response, and logs parsed outputs including normalized row types.

## Verbatim Masked Script Output

### Run 1 (Fresh Sheet: `latest` → `inserted: 1` → `updated: 1` → `query`)

```text
[check-sheets] env: .env.local=absent | urlSource=process.env | tokenSource=process.env
[check-sheets] APPS_SCRIPT_URL=script.google.com/macros/s/***/exec | APPS_SCRIPT_TOKEN=***
[1. latest] raw latest response:
{
  "ok": true,
  "latest": {}
}
[1. latest] parsed keys: 0
[2. upsert #1 (TEST)] raw upsert response:
{
  "ok": true,
  "inserted": 1,
  "updated": 0
}
[2. upsert #1 (TEST)] parsed: {"inserted":1,"updated":0,"total":1}
[3. upsert #2 (TEST duplicate)] raw upsert response:
{
  "ok": true,
  "inserted": 0,
  "updated": 1
}
[3. upsert #2 (TEST duplicate)] parsed: {"inserted":0,"updated":1,"total":1}
[4. query (TEST)] raw query response:
{
  "ok": true,
  "rows": [
    {
      "date": "2026-11-28",
      "province": "TEST",
      "prize": "DB",
      "position": "1",
      "number": "***"
    }
  ]
}
[4. query (TEST)] parsed count: 1
[check-sheets] All live SheetsRepository checks succeeded.
```

### Run 2 (After `normalizeDrawRow` Fix: Numeric `position` + Persisted `latest`)

```text
[check-sheets] env: .env.local=absent | urlSource=process.env | tokenSource=process.env
[check-sheets] APPS_SCRIPT_URL=script.google.com/macros/s/***/exec | APPS_SCRIPT_TOKEN=***
[1. latest] raw latest response:
{
  "ok": true,
  "latest": {
    "TEST": "2026-11-28"
  }
}
[1. latest] parsed: {"TEST":"2026-11-28"}
[2. upsert #1 (TEST)] raw upsert response:
{
  "ok": true,
  "inserted": 0,
  "updated": 1
}
[2. upsert #1 (TEST)] parsed: {"inserted":0,"updated":1,"total":1}
[3. upsert #2 (TEST duplicate)] raw upsert response:
{
  "ok": true,
  "inserted": 0,
  "updated": 1
}
[3. upsert #2 (TEST duplicate)] parsed: {"inserted":0,"updated":1,"total":1}
[4. query (TEST)] raw query response:
{
  "ok": true,
  "rows": [
    {
      "date": "2026-11-28",
      "province": "TEST",
      "prize": "DB",
      "position": "1",
      "number": "482915"
    }
  ]
}
[4. query (TEST)] parsed (1 row(s)): [{"date":"2026-11-28","province":"TEST","prize":"DB","position":1,"number":"482915"}]
[check-sheets] All live SheetsRepository checks succeeded.
```
