# Revision 1.3.4.12 — Expanded synthetic data

Nexora now adds 1,200 reproducible sample requests to the existing walkthrough: a fresh demo contains 1,229 requests, 24 clients and 12 assistants. The added records cover the preceding 365 days and include linked payments, messages, sample output files, appointments, request-creation audits and historical attendance with work, break and unverified segments. Data is explicitly fictional.

The generator is sized for browser-local storage, approximately 4.5 MB in UTF-16 for the fixed export's workspace and attendance. It does not represent full payroll, real collections or real business performance. Sample volumes, budgets and late-submission probabilities are deliberate assumptions. See [the dataset guide and CSVs](data/demo/README.md).

## Use the populated dashboard

Run `npm ci`, then `npm run start:local`, or open **Open Nexora.cmd** on Windows. Open <http://127.0.0.1:5192/> and choose Admin workspace. Month to date, Last month and Last 90 days have varied records. Use custom dates for the full year. Sample records are anchored once at first load; they are not regenerated on each refresh.

The same source also adds the sample records to an existing demo the next time it loads. It preserves original rows and user edits, retains a one-time backup of the saved workspace/attendance when applicable, and uses a version marker to avoid duplicate insertion. A failed storage write rolls back the upgrade. Existing IDs, storage identifiers and permissions remain unchanged. Saved records still belong to their browser origin and port; a new port starts a separate workspace. Previously saved walkthrough records are retained, including their original dates.

Fresh sample creation also fixes one legacy walkthrough payment dated after delivery and gives delivered walkthrough requests downloadable sample outputs. It does not rewrite those historical rows in already-saved workspaces. Connected Supabase data is not seeded or modified.

## Use the CSVs outside the app

The [nine CSV files](data/demo/README.md) use a fixed December 16, 2026, 12:00 Asia/Manila anchor for a reproducible SQL/Excel/Power BI exercise. `npm run demo:export` rebuilds only fresh synthetic exports. `python scripts/validate_demo_data.py` checks the exported files independently with SQLite. It does not read browser records or credentials.

See [validation](VALIDATION-1.3.4.12.md) for test results and browser checks. Earlier code, screenshots and sample sizes remain available in Git history.
