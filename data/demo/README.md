# Nexora synthetic practice data

These are fictional records for a small virtual-assistant agency. They support portfolio practice in SQL, Excel and Power BI. They are not real clients, payments, work logs or measured business results.

The fixed export is anchored at **December 16, 2026, 12:00 Asia/Manila**. Requests were created over the preceding 365 days. Some due dates and appointments fall after the anchor; recorded creation, payment, message, delivery and work-session events do not. The live demo generates its sample once at first opening, so its exact totals can differ from this fixed export. Saved demos retain their original anchor and edits.

## Files and record counts

| CSV | Rows | Grain and key |
| --- | ---: | --- |
| [profiles.csv](profiles.csv) | 37 | One person per `id`: 24 clients, 12 assistants and one Admin |
| [requests.csv](requests.csv) | 1,229 | One request per `id`; `number` is its display number |
| [payments.csv](payments.csv) | 2,409 | One payment request/installment per `id` |
| [messages.csv](messages.csv) | 796 | One illustrative conversation message per `id`; only a subset of conversations is populated |
| [appointments.csv](appointments.csv) | 151 | One sample appointment per `id` |
| [documents.csv](documents.csv) | 1,155 | One file record per `id`; generated outputs download as clearly labeled placeholder text |
| [audit_events.csv](audit_events.csv) | 1,206 | One request-creation audit event per `id`; not a full status-change history |
| [attendance_entries.csv](attendance_entries.csv) | 594 | One historical session per `id`; a sample of work, not a full timesheet |
| [attendance_segments.csv](attendance_segments.csv) | 879 | One segment per (`entryId`, `sequence`), classified as work, break or unverified |

[summary.json](summary.json) records the anchor, counts and approximate browser-storage size. The 1,200 new requests sit alongside 29 retained walkthrough requests. All nine CSVs together contain 8,456 rows.

## Join the data correctly

- `requests.clientId` joins to `profiles.id` where role is `client`.
- `requests.assigneeId` joins to `profiles.id` where role is `staff`; empty means unassigned.
- `payments.ticketId`, `messages.ticketId`, `documents.ticketId` and `audit_events.ticketId` join to `requests.id`.
- `appointments.clientId` and `staffId` join to the appropriate client and assistant profiles.
- `attendance_entries.ticketId` joins to `requests.id`; `staffId` identifies the assigned assistant.
- `attendance_segments.entryId` joins to `attendance_entries.id`.

Payments and messages each have multiple rows per request. Aggregate them separately before joining, otherwise request counts and money can be repeated. Use IDs as text keys rather than joining on names, titles or row order. [starter_analysis.sql](starter_analysis.sql) includes examples written for SQLite after importing the CSVs into tables with matching file names.

## Field meanings and import types

| Fields | Type and meaning |
| --- | --- |
| All `id`, `...Id` and `path` columns | Text; a path is a sample file locator, not a public URL |
| `createdAt`, `paidAt`, `deliveredAt`, appointment `start`/`end` | UTC ISO timestamps; convert to Asia/Manila (+08:00) before grouping by local calendar date |
| `dueDate` | Local calendar date, with both boundary dates included when filtering |
| `budget`, `amount` | Decimal USD; budget is a quoted amount, not cost or recognized revenue |
| `number`, `rating`, document `size`, segment `sequence` | Whole numbers; size is bytes, rating is 1–5 for completed work |
| Attendance `startedAt`, `endedAt`, `scheduledEnd`, `cursor`, `lastActivity`, `lastHeartbeat`; segment `from`/`to` | Epoch milliseconds, not Excel date serials; duration is (`to` − `from`) / 3,600,000 hours |
| `skills`, `flags`, `correction` | JSON text; parse if needed. Empty values represent nulls; corrections are not generated in this snapshot |
| Boolean fields | `true` / `false` strings in CSV; set the import type explicitly |

For Power BI, make separate Clients and Assistants dimension queries by filtering profiles on role. Relate each to its corresponding request key, then relate payments to requests and segments to attendance entries. Avoid activating multiple relationship paths from assistants to the same attendance rows. In Excel, import with **Data → From Text/CSV** so IDs stay text and dates are interpreted deliberately.

## Assumptions and useful exercises

The generator uses a fixed random seed, unequal client volumes and more requests near the anchor. Quotes range from $100 to $650 in the added records. Requests have 3–12 day lead times according to difficulty. Assigned projects generally have a 50% deposit and a 50% balance; generated deliveries require both to be marked Paid first. Some recent work is unassigned, awaiting payment, in progress, late or waiting for client review. Harder work has a higher illustrative late-submission probability. These patterns are designed examples, not findings about actual businesses.

Attendance has ended sessions only, with no simultaneous sessions for one assistant. It includes breaks, connection-gap segments and mixed review statuses. An Approved label is part of the synthetic example, not evidence of server verification. Scheduled appointments in the past do not prove attendance because the application's model does not store a completed appointment outcome.

Try answering:

1. How do requests created, deliveries submitted and payments marked paid vary by month? Explain their different date rules.
2. Which clients combine a high overdue count with a small on-time-delivery sample? Check the actual requests before ranking clients.
3. How much unpaid value is linked to undelivered work? Do not call it overdue invoicing: invoice due dates are absent.
4. Which service categories have more late submissions, and how do difficulty and sample size affect the comparison?
5. How much recorded time is work, break or unverified? Reconcile segment totals without treating them as productivity or a complete payroll.

Profit, renewal, causal impact and historical backlog cannot be calculated reliably from these records alone. Statuses are snapshots; the audit CSV is not a complete event log.

## Rebuild and check

```powershell
npm run demo:export
python scripts/validate_demo_data.py
```

The exporter builds a new synthetic workspace; it never reads your browser's saved records or a connected database. For a different fixed anchor, pass an ISO timestamp, for example `npm run demo:export -- "2026-12-16T12:00:00+08:00"`. Regenerating changes the CSVs in this folder. The Python check uses only the standard library and runs 12 SQL integrity checks, plus ID, row-count and attendance-segment checks.
