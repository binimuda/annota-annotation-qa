# Testing report

## Browser journey (Chromium, production preview)
| Check | Result |
|---|---|
| Empty dashboard shows "No data", no NaN | PASS |
| Invalid annotation rejected | PASS |
| Submit annotation | PASS |
| Edit submitted annotation | PASS |
| Unchanged resubmission blocked | PASS |
| Rejection without feedback blocked | PASS |
| QA: Approve | PASS |
| QA: Reject | PASS |
| QA: Request clarification | PASS |
| Two-reviewer comparison | PASS |
| Reason and clarification saved | PASS |
| Duplicate comparison blocked | PASS |
| Cancel comparison | PASS |
| Comparison persists after refresh | PASS |
| Analytics charts render from records | PASS |
| Filter shows empty state | PASS |
| Clear filters restores data | PASS |
| CSV annotations: 1 rows | PASS |
| CSV qa-history: 3 rows | PASS |
| CSV comparisons: 1 rows | PASS |
| CSV analytics-summary: 11 rows | PASS |
| No sideways scroll, 7 sections, 1280px light | PASS |
| No sideways scroll, 7 sections, 1280px dark | PASS |
| No sideways scroll, 7 sections, 768px light | PASS |
| No sideways scroll, 7 sections, 768px dark | PASS |
| No sideways scroll, 7 sections, 390px light | PASS |
| No sideways scroll, 7 sections, 390px dark | PASS |
| Deep link survives refresh | PASS |
| Reset clears data and confirms | PASS |
| Corrupted storage shows a warning | PASS |
| No page or console errors | PASS |

## Automated and build
15 Vitest tests passed. `npm run build` passed with no chunk-size warning. Main script 268 kB (84 kB gzip), charts 434 kB (122 kB gzip), previously one 698 kB file. Load time was not measured.

## Not verified
Live Vercel deployment, Safari, Firefox, physical phones, screen readers, a full keyboard-only pass, opening CSVs in Excel or Sheets, two tabs at once.
