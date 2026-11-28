# XSMN Stats — Live Sheets Check Report (Run 2)

- **Timestamp (UTC)**: `2026-11-28 12:41`
- **Report File**: `report/report-20261128-1241-live-check2.md`
- **Credentials**: `APPS_SCRIPT_URL=***`, `APPS_SCRIPT_TOKEN=***` (provided via app runtime environment; never logged)

## Root Cause Found

- The first live call (`action: "latest"`) returned **HTTP 401** (`text/html`) directly on the initial `POST` hop with no redirect.
- Inspecting only the URL structure (without exposing the URL or token) revealed that `APPS_SCRIPT_URL` is a **Google Apps Script Library URL** (`https://script.google.com/macros/library/...`), not a **Web App deployment URL** (`https://script.google.com/macros/s/.../exec`).
- Google Apps Script Library endpoints cannot execute `doPost(e)` and reject unauthenticated HTTP `POST` requests with HTTP `401`.

## Fixes Made

1. **`scripts/check-sheets.ts` (109 lines)**:
   - Added `maskSecrets()` to replace `APPS_SCRIPT_URL` and `APPS_SCRIPT_TOKEN` with `***` in all stdout and error messages.
   - Logged masked env source (`APPS_SCRIPT_URL=***`, `APPS_SCRIPT_TOKEN=***`) and parsed summaries for `latest`, both `TEST` upserts, and the `TEST` query.
2. **`lib/db/sheets-repository.ts` (192 lines)**:
   - Added URL path validation in `assertConfigured()` to detect `/macros/library/` and `/dev` endpoints and throw an actionable error without exposing the URL or token.
   - Added an HTTP `401`/`403` hint reminding to verify Web App deployment access (`Who has access: Anyone`) and the `/exec` endpoint.

## Verbatim Masked Script Output

### Run 1 (Before URL Guard)

```text
[check-sheets] env source: process.env | APPS_SCRIPT_URL=*** | APPS_SCRIPT_TOKEN=***
[check-sheets] Failed: Apps Script latest failed with HTTP 401: <!DOCTYPE html><html lang="zh"><head><script nonce="NukBl0a7VWiREHmyEMwEuA">window['ppConfig'] = {productName: '26981ed0d57bbad37e728ff58134270c', deleteIsEnforced:  false , sealIsEnforced:  false , heartbeatRate:  0.5 , periodicReportingRateMillis:  60000.0 , disableAllReporting:  false };(function
```

### Run 2 (After URL Guard)

```text
[check-sheets] env source: process.env | APPS_SCRIPT_URL=*** | APPS_SCRIPT_TOKEN=***
[check-sheets] Failed: APPS_SCRIPT_URL is a Google Apps Script Library URL (/macros/library/...). Deploy as a Web App (Execute as: Me, Who has access: Anyone) and use the /macros/s/.../exec URL.
```

## Required Action to Complete Live Verification

1. In Google Apps Script, choose **Deploy → New deployment → Select type: Web app** with **Execute as: Me** and **Who has access: Anyone**.
2. Copy the Web App URL (`https://script.google.com/macros/s/.../exec`) into the `APPS_SCRIPT_URL` secret (or `.env.local`).
3. Re-run `npx tsx scripts/check-sheets.ts` to verify `latest`, the two `TEST` upserts (insert then update), and the `TEST` query.
