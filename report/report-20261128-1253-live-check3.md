# XSMN Stats — Live Sheets Check Report (Run 3)

- **Timestamp (UTC)**: `2026-11-28 12:53`
- **Report File**: `report/report-20261128-1253-live-check3.md`
- **Credentials**: `APPS_SCRIPT_URL=***`, `APPS_SCRIPT_TOKEN=***` (never printed or logged)

## Findings

1. Checked for `.env.local` (not present in workspace) and ran `npx tsx scripts/check-sheets.ts` using the app runtime environment (`APPS_SCRIPT_URL=***`, `APPS_SCRIPT_TOKEN=***`).
2. Run 1 failed immediately at `SheetsRepository.assertConfigured()` because the runtime `APPS_SCRIPT_URL` still pointed to a Google Apps Script Library path (`/macros/library/...`).
3. Restarted the dev server to reload runtime environment variables (`new next-server` process started) and ran `npx tsx scripts/check-sheets.ts` again (Run 2).
4. Run 2 returned the exact same result: the container's injected `APPS_SCRIPT_URL` still has path prefix `/macros/library/...` instead of `/macros/s/.../exec`.
5. No code changes were needed in `lib/db/sheets-repository.ts` or `scripts/check-sheets.ts`; the blocker is that the updated `/exec` Web App URL has not yet taken effect in the container's environment (or the saved secret still contains the `/macros/library/...` URL).

## Verbatim Masked Script Output

### Run 1 (Before Dev Server Restart)

```text
[check-sheets] env source: process.env | APPS_SCRIPT_URL=*** | APPS_SCRIPT_TOKEN=***
[check-sheets] Failed: APPS_SCRIPT_URL is a Google Apps Script Library URL (/macros/library/...). Deploy as a Web App (Execute as: Me, Who has access: Anyone) and use the /macros/s/.../exec URL.
```

### Run 2 (After Dev Server Restart)

```text
[check-sheets] env source: process.env | APPS_SCRIPT_URL=*** | APPS_SCRIPT_TOKEN=***
[check-sheets] Failed: APPS_SCRIPT_URL is a Google Apps Script Library URL (/macros/library/...). Deploy as a Web App (Execute as: Me, Who has access: Anyone) and use the /macros/s/.../exec URL.
```

## Next Step

1. Verify that `APPS_SCRIPT_URL` in the Secrets panel is saved with the Web App URL (`https://script.google.com/macros/s/.../exec`, not `/macros/library/...`), or add it to `.env.local`.
2. Ensure the updated secret is applied to the workspace environment, then re-run `npx tsx scripts/check-sheets.ts`.
