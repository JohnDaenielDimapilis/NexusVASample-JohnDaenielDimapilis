# Validation — Nexora 1.3.4.12

Validated on December 16, 2026, using the synthetic dataset, local Chromium preview and independent CSV checks. No connected production database was seeded or modified.

## Automated checks

- `npm run check`: 112 tests across ten files, TypeScript checking and the development build. Five new tests cover reproducible generation, valid record relationships and chronology, attendance without overlapping sessions, preservation of existing edits/attendance during an upgrade, and rollback when storage is insufficient.
- `npm run demo:export`: generated the fixed December 16, 2026, 12:00 Asia/Manila snapshot with 8,456 rows across nine CSVs. The workspace plus attendance is approximately 4,496,434 bytes using a conservative UTF-16 estimate, excluding pre-existing browser records and backups.
- `python scripts/validate_demo_data.py`: 12 SQL checks passed for joins, dates, payment timing, budgets, deliverables, participant messages, attendance and appointment conflicts. CSV counts, unique IDs and contiguous attendance segments passed. All five starter analysis queries executed successfully.
- `git diff --check`: no whitespace errors.

The fixed snapshot has 1,229 requests, 2,409 payments, 796 messages, 151 appointments, 1,155 document records, 1,206 creation audits, 594 historical attendance sessions and 879 work/break/unverified segments. There are 37 profiles: 24 clients, 12 assistants and one Admin. Twenty-nine requests belong to the retained walkthrough; 1,200 are added by the new generator.

## Browser checks

The live dataset is anchored to its first opening, rather than the fixed CSV timestamp. In the checked preview it persisted 1,229 unique requests, 24 clients, 12 assistants and 590 attendance sessions. Reloading retained those counts and did not duplicate requests. The difference from the fixed export's attendance count reflects the earlier live anchor, with future work excluded.

Date and client filters changed the displayed figures as expected:

| Selection | Payments marked Paid |
| --- | ---: |
| All clients, month to date | $25,052.50 |
| All clients, last month | $39,762.50 |
| All clients, last 90 days | $123,567.50 |
| Studio North, last 90 days | $16,207.50 |

The browser's Studio North CSV was parsed independently and its payment rows totaled exactly $16,207.50. Month-to-date delivery showed 64 submitted requests, 44 on time, and 93 requests due. The dashboard showed its synthetic-data label and populated client, issue, team and attendance panels. The in-app preview was opened with the expanded dataset for review.

Desktop/mobile layout, navigation and larger request/time lists were checked. Current screenshots accompany the README. The browser console was checked for errors during the final flow.

## Limits

The sample deliberately contains a mixture of late work, unpaid balances and review delays. Those patterns are assumptions, not conclusions from real operations. Attendance is a representative historical subset, not complete payroll. Current statuses cannot reconstruct earlier backlog, and creation audits are not complete status histories. Placeholder outputs are sample text, not completed client deliverables.

The dataset is stored once per browser origin; a new port or browser starts a separate demo. Existing rows and user edits are preserved on upgrade, and earlier saved walkthrough inconsistencies are not rewritten. Browser storage limits can vary; an upgrade that does not fit restores the original records. The CSV exporter always creates fresh fictional data and does not export browser backups or connected records.

Vite's existing large-bundle warning remains: the main JavaScript chunk is approximately 525 kB minified. The build completes. This revision does not claim production performance, payroll verification or improved business results.
