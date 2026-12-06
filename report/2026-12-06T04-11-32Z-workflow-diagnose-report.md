# Daily Sync Workflow Hardening & Report Naming Rule Update

- **Generated (UTC)**: `2026-12-06T04-11-32Z`
- **Previous Commit**: `f349144` (`fix(scraper): fill 5-day gap and raise daily sync lookback to 7 days`)
- **Scope**:
  1. Inspect and verify `.github/workflows/daily-sync.yml` cron lines (`45 9 * * *` and `30 10 * * *`).
  2. Add a first step `"Diagnostics"` printing `date -u`, `github.event.schedule`, and `"set"` / `"MISSING"` status (never values) for `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`, `SITE_URL`, and `REVALIDATE_SECRET`.
  3. Harden the sync step to fail immediately with a clear message naming any missing required secret (`APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`).
  4. Update `RULES.md` to standardize timestamp-first report filenames (`YYYY-MM-DDTHH-mm-ssZ-<name>-report.md`).
  5. Validate `.github/workflows/daily-sync.yml`, run `npm run build` (`NODE_ENV=production`), append verbatim outputs and `git diff --stat`, and commit.
- **Secrets Policy**: All secrets (`APPS_SCRIPT_TOKEN`, `REVALIDATE_SECRET`, full `APPS_SCRIPT_URL`) are masked (`***`).

---

## 1. Literal `git diff --stat` (Against Previous Commit `f349144`)

```text
 .github/workflows/daily-sync.yml | 34 +++++++++++++++++++++++++++++++++-
 RULES.md                         |  4 ++--
 2 files changed, 35 insertions(+), 3 deletions(-)
```

## 2. Cron Lines & YAML Validation Output

```text
=== CRON LINES ===
5:    - cron: '45 9 * * *'
6:    - cron: '30 10 * * *'

=== YAML VALIDATION ===
YAML syntax valid (yaml + js-yaml).
Verified crons: [{"cron":"45 9 * * *"},{"cron":"30 10 * * *"}]
Verified steps: ["Diagnostics","Checkout repository","Setup Node.js","Install dependencies","Run daily XSMN sync","Revalidate draws cache","Warm home and 21 province caches"]
```

## 3. Updated `.github/workflows/daily-sync.yml`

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
      - name: Diagnostics
        env:
          EVENT_SCHEDULE: ${{ github.event.schedule }}
          APPS_SCRIPT_URL: ${{ secrets.APPS_SCRIPT_URL }}
          APPS_SCRIPT_TOKEN: ${{ secrets.APPS_SCRIPT_TOKEN }}
          SITE_URL: ${{ secrets.SITE_URL }}
          REVALIDATE_SECRET: ${{ secrets.REVALIDATE_SECRET }}
        run: |
          echo "UTC now: $(date -u)"
          echo "github.event.schedule: ${EVENT_SCHEDULE:-<none>}"
          for NAME in APPS_SCRIPT_URL APPS_SCRIPT_TOKEN SITE_URL REVALIDATE_SECRET; do
            VALUE="${!NAME:-}"
            if [ -n "${VALUE}" ]; then
              echo "${NAME}: set"
            else
              echo "${NAME}: MISSING"
            fi
          done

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
        run: |
          set -euo pipefail
          MISSING=()
          if [ -z "${APPS_SCRIPT_URL:-}" ]; then
            MISSING+=("APPS_SCRIPT_URL")
          fi
          if [ -z "${APPS_SCRIPT_TOKEN:-}" ]; then
            MISSING+=("APPS_SCRIPT_TOKEN")
          fi
          if [ "${#MISSING[@]}" -gt 0 ]; then
            echo "ERROR: Missing required GitHub Actions secret(s) for daily XSMN sync: ${MISSING[*]}" >&2
            exit 1
          fi
          npx --yes tsx scripts/daily-sync.ts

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

## 4. Lint & Build Output (`npm run lint` + `NODE_ENV=production npm run build`)

```text
> ai-studio-applet@0.1.0 lint
> eslint .

> ai-studio-applet@0.1.0 build
> next build

   ▲ Next.js 15.5.29

   Creating an optimized production build ...
 ✓ Compiled successfully in 4.2s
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
┌ ƒ /                                    2.64 kB         108 kB
├ ○ /_not-found                            995 B         103 kB
├ ƒ /[province]                          1.98 kB         108 kB
├ ƒ /api/revalidate                        131 B         103 kB
├ ƒ /do-ve-so                               2 kB         108 kB
├ ƒ /ket-qua/[day]                          2 kB         108 kB
├ ƒ /robots.txt                            131 B         103 kB
└ ƒ /sitemap.xml                           131 B         103 kB
+ First Load JS shared by all             102 kB
  ├ chunks/255-864ef5436c005440.js       46.3 kB
  ├ chunks/4bd1b696-21f374d1156f834a.js  54.2 kB
  └ other shared chunks (total)          1.87 kB

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

## 5. Relevant File Tree

```text
.github/workflows/daily-sync.yml
RULES.md
report/2026-12-06T04-11-32Z-workflow-diagnose-report.md
```
