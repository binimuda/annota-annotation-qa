# Annota
A browser-based data annotation and quality assurance workspace, built as an independent portfolio project.

> Independent demonstration project. Not affiliated with Meta, Teleperformance or any other company or platform. All content is fictional.

## Why
Label quality depends on more than picking a category: written guidance, review and comparing how two people read the same text all matter. Annota connects those steps in one small application.

## Features
30 fictional tasks and 8 labels, drafts and editing, guidelines, QA approve/reject/clarify with history, two-reviewer Consistency Lab, filtered analytics, four CSV exports, light and dark themes.

## Screenshots
![Dashboard](docs/screenshots/dashboard-1280-light.png)
![Annotation workspace](docs/screenshots/workspace-1280-light.png)
![QA review](docs/screenshots/qa-review.png)
![Consistency Lab](docs/screenshots/lab-1280-light.png)

## Stack and structure
React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide, localStorage. No backend or environment variables.

    src/data.ts, guidelines.ts     labels, tasks, guidance
    src/store.ts, comparisons.ts   records, validation, persistence
    src/analytics.ts               metrics and CSV (pure functions)
    src/Workspace, pages, Lab, Analytics, Chart, About (.tsx)
    src/*.test.*                   automated tests
    scripts/e2e.py                 browser journey

## Run and test
Node 22.12 or later. `npm install`, `npm run dev`. `npm test` runs unit and component tests; `npm run build` type-checks and builds. For the browser journey (needs Python Playwright with Chromium): `npm run preview`, then `python3 scripts/e2e.py`, which rewrites TESTING.md and screenshots.

## Metrics
- QA approval, rejection, clarification: count ÷ current annotation versions with a QA decision. Pending is excluded. Editing returns a record to pending.
- Agreement / disagreement: matching / conflicting labels ÷ comparisons. Simple percentages, not Cohen's Kappa. A disagreement is not a confirmed error.
- Contested categories: each disagreement counts once for both labels.
- A zero denominator shows "No data" or "No comparisons".

## CSV exports
Annotations, QA history, reviewer comparisons and headline summary. All saved records, UTF-8, UTC timestamps. Cells starting with =, +, -, @ get a leading apostrophe.

## Deployment
See DEPLOY.md.

## Known limitations
- One browser only; no accounts, roles or sync. Anyone using it sees all history, so reviewer independence relies on an honest handover.
- Reference labels ship in the client.
- Volume over time uses each annotation's last save, not an edit history.
- Unsaved and half-finished entries are lost on refresh.
- Corrupted records are skipped and backed up in localStorage; there is no restore screen.

## Future work
Accounts and a database, assigned blind review, chance-corrected agreement, guideline versioning, import of task sets.
