# XSMN Stats — Live Sheets Check & Fork Sync Report

- **Timestamp (UTC)**: `2026-11-28 12:34`
- **Report File**: `report/report-20261128-1234-live-check.md`

## Summary

1. **Updated `.github/workflows/sync-fork.yml`** (25 lines):
   - Sets `GH_TOKEN` from `${{ secrets.GH_TOKEN || secrets.GITHUB_TOKEN }}` with `permissions: { contents: write }`.
   - Explicitly resolves the fork's upstream parent repository via `gh api "repos/$REPOSITORY" --jq '.parent.full_name // empty'` and runs `gh repo sync "$REPOSITORY" --source "$UPSTREAM"`.
2. **Hardened `lib/db/sheets-repository.ts`** (169 lines) & `lib/db/index.ts` (20 lines):
   - Reads raw response text before parsing JSON so HTML or non-JSON Apps Script error pages produce clear diagnostics.
   - Added optional `onRawResponse` callback in `SheetsRepositoryConfig` to inspect every raw JSON response (including `{ ok: false }` responses before throwing).
   - Throws when `parsed.ok !== true`.
3. **Created `scripts/check-sheets.ts`** (81 lines):
   - Loads `.env.local` when present (falling back to `process.env`).
   - Instantiates `SheetsRepository` with raw JSON response logging and runs `latest` → `upsert` (`province: "TEST"`) → duplicate `upsert` (`province: "TEST"`) → `query` (`province: "TEST"`).
4. **Live Execution Blocker**:
   - `.env.local` does not exist in the workspace and neither `APPS_SCRIPT_URL` nor `APPS_SCRIPT_TOKEN` is set in the environment, so live Apps Script calls could not execute yet. Add `.env.local` (or set both env vars) and rerun `npx tsx scripts/check-sheets.ts`.

## Verbatim Script Output (`npx tsx scripts/check-sheets.ts`)

```text
[check-sheets] .env.local not found; using process.env
[check-sheets] Failed: SheetsRepository requires APPS_SCRIPT_URL and APPS_SCRIPT_TOKEN.
```

## Final `.github/workflows/sync-fork.yml`

```yaml
name: Sync Fork

on:
  schedule:
    - cron: '0 0 * * *'
  workflow_dispatch:

permissions:
  contents: write

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - name: Sync fork default branch with upstream
        env:
          GH_TOKEN: ${{ secrets.GH_TOKEN || secrets.GITHUB_TOKEN }}
          REPOSITORY: ${{ github.repository }}
        run: |
          UPSTREAM=$(gh api "repos/$REPOSITORY" --jq '.parent.full_name // empty')
          if [ -z "$UPSTREAM" ]; then
            echo "Repository $REPOSITORY has no upstream parent fork." >&2
            exit 1
          fi
          gh repo sync "$REPOSITORY" --source "$UPSTREAM"
```
