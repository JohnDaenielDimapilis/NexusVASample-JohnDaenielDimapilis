# Nexora 1.3.4.15 — shorter pages and focused workspaces

The previous glass dashboard stacked every report and rendered the complete work-board archive. With 1,136 completed requests, the board could exceed 200,000 pixels in height. This revision keeps the glass appearance and relay logo while making the information easier to reach.

Open **Open Nexora.cmd** or run `npm run dev`, then visit **http://127.0.0.1:5195/**. Choose a demo role. The synthetic dataset, permissions, reporting calculations and simulated-payment boundaries remain in place. Earlier revisions are retained in Git history.

## What changed

- Admin starts with summary figures and two urgent decisions. Summary, Activity, Clients and Team views separate the reports. The desktop summary also includes its chart; mobile users open Activity for the full chart.
- Client and Assistant dashboards have Priorities, My work and Updates views. The initial view shows two priority records and the next appointment. Running attendance controls remain visible when a session is active; the empty timer panel is no longer repeated on the overview.
- Mobile reporting filters expand when needed. Selected dates and the client scope remain visible, and comparison dates remain in the report context. Date editors, metric drawers and CSV exports retain their existing rules.
- Work-board stages show four requests at a time on desktop and three on mobile. Mobile displays one selected stage. Previous/next controls and direct page selection reach the whole archive. Search and filters apply before pagination.
- Attendance history, client accounts and their request histories, client performance, assistants and templates now use bounded pages. Mobile client selection uses a named dropdown. Attendance rosters, work-board workload details, template deliverables and matching preferences expand through native disclosures.
- Shared tables start with four rows on narrow screens and retain their desktop defaults. Users can choose another row count or jump directly to a page. Changing the filtered record set or sorting returns to page one; background refreshes of the same records preserve the chosen page.
- Reduced excess padding, repeated explanations and decorative card images. Core controls remain usable; the mobile styling retains 44px control targets. Chart geometry now follows its container width instead of relying on a wide chart that needs horizontal scrolling.

`public/compact-workspace.css` layers the density changes after the glass theme. The new collection and view controls are shared components. No new runtime dependency or production integration was added.

See [validation and measured page heights](VALIDATION-1.3.4.15.md), [portfolio case study](docs/PORTFOLIO-DASHBOARD.md) and [logo assets](docs/BRAND.md).
