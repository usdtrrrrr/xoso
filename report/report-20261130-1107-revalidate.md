# Daily Sync Cache Revalidation & Warm-Up Workflow Report

- **Generated (UTC)**: `2026-11-30 11:07 UTC`
- **Scope**:
  1. Update `.github/workflows/daily-sync.yml` after the daily sync step with two `continue-on-error: true` steps:
     - Step 1: `POST` to `${{ secrets.SITE_URL }}/api/revalidate` using `REVALIDATE_SECRET` from GitHub secrets in the exact format expected by `app/api/revalidate/route.ts`, failing the step on any non-200 HTTP response without ever echoing secrets.
     - Step 2: Sequentially `GET` `/` and all 21 province pages (`/[slug]`) to warm Next.js `unstable_cache`, printing each path and HTTP status code.
  2. Verify `POST /api/revalidate` locally against `next start` with a test `REVALIDATE_SECRET`: test missing, wrong, and correct secret (expect `401`, `401`, `200`).
  3. Validate `.github/workflows/daily-sync.yml` parses cleanly as valid YAML and record the final YAML file verbatim.
  4. Run `npm run build` and append verbatim masked outputs per step.
- **Secrets Policy**: Secrets (`APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, `SITE_URL`) are passed via step `env:` only and never echoed or logged.

---

## Step 1: YAML Validation & Final `.github/workflows/daily-sync.yml`

Validated with `js-yaml` (`logs/revalidate-yaml.log`) and confirmed all 21 province slugs match `lib/provinces.ts`:

```text
YAML_PARSE_OK=true
workflowName=Daily XSMN Sync
stepCount=6
  1. Checkout repository (continue-on-error=false)
  2. Setup Node.js (continue-on-error=false)
  3. Install dependencies (continue-on-error=false)
  4. Run daily XSMN sync (continue-on-error=false)
  5. Revalidate draws cache (continue-on-error=true)
  6. Warm home and 21 province caches (continue-on-error=true)
warmProvinceSlugCount=21 (matches lib/provinces.ts=true)
99 .github/workflows/daily-sync.yml
```

### Final `.github/workflows/daily-sync.yml`

```yaml
name: Daily XSMN Sync

on:
  schedule:
    - cron: '45 9 * * *'
    - cron: '30 10 * * *'
  workflow_dispatch:

jobs:
  daily-sync:
    runs-on: ubuntu-latest
    timeout-minutes: 55
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: Install dependencies
        run: npm ci

      - name: Run daily XSMN sync
        env:
          APPS_SCRIPT_URL: ${{ secrets.APPS_SCRIPT_URL }}
          APPS_SCRIPT_TOKEN: ${{ secrets.APPS_SCRIPT_TOKEN }}
        run: npx --yes tsx scripts/daily-sync.ts

      - name: Revalidate draws cache
        continue-on-error: true
        env:
          SITE_URL: ${{ secrets.SITE_URL }}
          REVALIDATE_SECRET: ${{ secrets.REVALIDATE_SECRET }}
        run: |
          set -euo pipefail
          if [ -z "${SITE_URL:-}" ] || [ -z "${REVALIDATE_SECRET:-}" ]; then
            echo "Missing SITE_URL or REVALIDATE_SECRET secret; skipping revalidation."
            exit 1
          fi
          BASE_URL="${SITE_URL%/}"
          STATUS="$(curl -sS -o /tmp/revalidate.out -w '%{http_code}' \
            -X POST \
            -H "Authorization: Bearer ${REVALIDATE_SECRET}" \
            "${BASE_URL}/api/revalidate")"
          echo "POST /api/revalidate -> HTTP ${STATUS}"
          if [ "${STATUS}" -ne 200 ]; then
            echo "Cache revalidation failed with HTTP ${STATUS}."
            exit 1
          fi

      - name: Warm home and 21 province caches
        continue-on-error: true
        env:
          SITE_URL: ${{ secrets.SITE_URL }}
        run: |
          set -euo pipefail
          if [ -z "${SITE_URL:-}" ]; then
            echo "Missing SITE_URL secret; skipping cache warm-up."
            exit 1
          fi
          BASE_URL="${SITE_URL%/}"
          FAILED=0
          PATHS=(
            "/"
            "/tp-hcm"
            "/dong-thap"
            "/ca-mau"
            "/ben-tre"
            "/vung-tau"
            "/bac-lieu"
            "/dong-nai"
            "/can-tho"
            "/soc-trang"
            "/tay-ninh"
            "/an-giang"
            "/binh-thuan"
            "/vinh-long"
            "/binh-duong"
            "/tra-vinh"
            "/long-an"
            "/binh-phuoc"
            "/hau-giang"
            "/tien-giang"
            "/kien-giang"
            "/da-lat"
          )
          for PATH_ITEM in "${PATHS[@]}"; do
            STATUS="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 60 "${BASE_URL}${PATH_ITEM}" || echo "000")"
            echo "GET ${PATH_ITEM} -> HTTP ${STATUS}"
            if [ "${STATUS}" != "200" ]; then
              FAILED=1
            fi
          done
          if [ "${FAILED}" -ne 0 ]; then
            echo "One or more pages returned a non-200 status during cache warm-up."
            exit 1
          fi
```

---

## Step 2: Local `next start` Verification (`POST /api/revalidate`, `logs/revalidate-curl.log`)

```text
REVALIDATE_SECRET=*** (ephemeral test secret, never logged)
1. Missing secret -> HTTP 401 | body={"ok":false,"error":"Unauthorized."}
2. Wrong secret   -> HTTP 401 | body={"ok":false,"error":"Unauthorized."}
3. Correct secret -> HTTP 200 | body={"ok":true,"revalidated":true,"tag":"draws","timestamp":"2026-11-30T11:09:19.808Z"}
expected=[401, 401, 200] | actual=[401, 401, 200] | pass=true
```

---

## Step 3: Production Build (`NODE_ENV=production npm run build`, `logs/revalidate-build.log`)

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
