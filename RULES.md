# XSMN Stats — Project Rules

## Core Constraints
- **File Length Limit**: Every source file must stay strictly under **200 lines**. Split modules before they approach the limit.
- **Single Responsibility**: Each module has **one clear responsibility** (types, repository interface, JSON persistence, Sheets stub, scraper sync, source fetching, statistical helpers).
- **Strict TypeScript**: No `any`, explicit interfaces at module boundaries, and clean barrel exports per domain folder.

## Folder Boundaries
- `app/`: Next.js App Router pages, layouts, and route handlers only. No direct file I/O or scraping logic inside UI components.
- `lib/db/`: Storage abstractions and repository implementations (`DrawRepository`, `JsonRepository`, `SheetsRepository`).
- `lib/scraper/`: Incremental draw ingestion logic and external source fetchers.
- `lib/stats/`: Pure statistical calculation modules operating on `DrawEntry[]`.
- `data/`: Local JSON dataset (`data/draws.json`) used by `JsonRepository`.
- `report/`: Timestamped build and task reports (`YYYY-MM-DDTHH-mm-ssZ-<name>-report.md`). Never overwrite existing report files.

## Storage & Data Model
- All persistence flows through the `DrawRepository` interface.
- Active default storage is `JsonRepository` (`data/draws.json`).
- `SheetsRepository` is reserved for Google Apps Script integration configured via `APPS_SCRIPT_URL` and `APPS_SCRIPT_TOKEN` environment variables (never hardcoded).
- **Unique Key**: Every draw entry is uniquely identified by the composite key:
  `date + province + prize + position` (`${date}|${province}|${prize}|${position}`).
- Writes must use idempotent upsert semantics keyed by the unique composite key.

## Scraper Invariants
- Always read the latest stored date per province before fetching.
- Only request and ingest dates strictly newer than the latest stored date for each province.
- **Never re-fetch already stored dates.**
- Persist newly fetched records through `DrawRepository.upsertMany`.

## Reporting & Verification & Git Workflow
- Every milestone ends with `npm run build`.
- Record actions taken, verbatim build output, the literal `git diff --stat` against the previous commit, and the real file tree in a new report named `YYYY-MM-DDTHH-mm-ssZ-<name>-report.md` under `report/`.
- Commit all changes after each completed task with a clear, descriptive commit message.
