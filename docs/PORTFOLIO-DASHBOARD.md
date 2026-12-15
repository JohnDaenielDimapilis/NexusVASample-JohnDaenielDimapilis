# Nexora: turning an operations summary into an explorable report

Nexora (formerly NexusVA) is an existing workspace for clients, virtual assistants and an administrator. Its Admin overview already showed payment totals, delivery performance, workload and requests needing attention. The portfolio problem was to help a reviewer move from a total to a pattern, then to the records behind it, without losing track of the date rules.

This revision extends [the original repository](https://github.com/JohnDaenielDimapilis/NexusVASample-JohnDaenielDimapilis). It is an improvement to an existing application, rather than a claim that the whole application was newly built for this case study. Its analytical work covers metric definitions, grouping, consistent filters, record reconciliation and readable presentation. The implementation uses React, TypeScript, CSS and Vitest. It is not a Power BI report or a SQL data pipeline.

Revision 1.3.4.13 added an iOS-inspired glass design across all three workspaces, with frosted navigation, rounded controls and readable chart/table surfaces. Revision 1.3.4.14 adds the [relay logo](BRAND.md) and matching light/dark wordmarks. Revision 1.3.4.15 separates reports into focused views and paginates large collections to reduce scrolling, with [before/after measurements](../VALIDATION-1.3.4.15.md). Revision 1.3.4.12 supplied the larger practice dataset: a fresh demo has 1,229 requests across a year, 24 clients, 12 assistants and 2,409 payment records. [Nine CSV files](../data/demo/README.md) provide 8,456 synthetic rows for SQL, Excel or Power BI work, with starter queries and independent integrity checks. Existing saved demos receive additive records and retain their edits and backups. Current screenshots use this expanded dataset; the smaller numerical reconciliation example later in this paper remains explicitly historical.

## The decision the dashboard supports

An administrator needs to know whether requests and deliveries are occurring at similar times, which clients have unfinished work past its due date, and which records explain a payment total. The activity chart shows requests created and deliveries submitted over the chosen dates. The client table puts delivery risk, on-time submission results and recorded payments side by side. A client selection applies to every overview panel, detail drawer and exported report.

![Improved Admin dashboard](images/ios-glass-admin-light.png)

Compare with the [original dashboard](images/dashboard-before.png), or see the [desktop dark appearance](images/ios-glass-admin-dark.png).

The current Nexora screenshots use illustrative data captured on December 16, 2026. The original Nexus screenshot and the numerical reconciliation below were captured on December 15 in revision 1.3.4.10; their original assets remain in Git history at commit fbb215b. The original desktop image uses December 1–31; the rebranded desktop uses month to date. Different capture dates and filters can change the displayed totals. New users start with Month to date, and can choose other periods. The current mobile and dark-mode examples also show Month to date. Sample dates are generated relative to the first opening of a fresh demo; saved browser workspaces are not reset automatically, so a later opening can produce different totals.

## What each number means

| Measure | Included records and calculation | Interpretation limit |
| --- | --- | --- |
| Requests created | Count requests whose creation date falls inside the selected local dates | These are not necessarily due or delivered in that period |
| Deliveries submitted | Count requests with a delivery timestamp inside the dates | Submission is separate from client acceptance; only the stored submission is counted |
| On-time delivery | Deliveries submitted on or before their request's due date, divided by all deliveries submitted in the period; rounded to a whole percent | No deliveries means an unknown rate, displayed as a dash or “No deliveries”; the table shows the numerator and denominator |
| Requests due | Count requests with due dates in the selected period | Includes future due dates when the chosen range extends into the future |
| Overdue | Requests due in the selected period, still unfinished, with no recorded delivery and a due date before today | Current status is used; this does not recreate historical backlog |
| Payments marked paid | Sum payment amounts with a Paid status and paid date inside the period, joined to an existing request | Simulated in demo mode; this is neither revenue recognition nor profit |
| Outstanding payments | Sum current non-Paid records created inside the selected dates and joined to a request | Invoice due dates are absent, so these are not labeled overdue invoices |
| Client results | Group the included created requests, due requests, submitted deliveries and payments by the request's client ID | Each measure keeps its own date rule; it is not one fixed group of requests |
| Attendance | Recorded work segments overlapping the period; client filtering retains entries linked to that client's requests | Browser activity is not proof of productivity; corrections are excluded from these period hours |

Open Activity for the full activity chart, or Clients for the sortable client report. Desktop Summary also includes a compact activity chart. The activity chart uses at most twelve contiguous calendar intervals. Every included event belongs to exactly one interval, including the first and last day. Zero-count intervals are retained. Both series share a zero-based count axis. A View data button exposes the interval values in a table. Created and delivered totals should not be divided to calculate a completion rate: deliveries may relate to requests created before the range.

For client filtering, request IDs link requests to payments and attendance. Filtering occurs before the report is calculated, so the summary, breakdown and detail drawers use the same records. The client table retains request owners whose profile is missing under “Unknown client.” Payment records without a matching request are excluded by the existing report rules. In production, excluded records should also feed a separate data-quality queue; this revision does not add that queue.

## An example interpretation, with evidence

In the December 1–15 demo view checked during the original revision 1.3.4.10 validation, the workspace recorded $2,665 across seven Paid records and six submitted deliveries, five of which were on time. Selecting Studio North changed the payment total to $1,410 across four records: $350, $480, $400 and $180. The payment drawer and downloaded CSV showed those same four records. The filtered activity view contained eight created requests and three submitted deliveries. The CSV contained eight `request_created` rows, three `delivery` rows and four `request` rows selected by due date.

Those different request counts are expected because the date rules differ. A request can be created in one period and due in another. Each CSV row type describes a separate view of the underlying records. A request can appear in more than one row type; filter by `type` before counting or summing. The amount column contains payment amounts, request budgets or attendance hours according to row type, and must not be summed across all types.

Studio North also had two requests past due with no recorded delivery, while its three submitted deliveries were all on time. Both statements can be true: the submitted-delivery rate excludes work that has not been submitted. An administrator should review those two overdue requests before treating the 100% delivery figure as a complete picture. Small samples such as three deliveries do not establish a reliable long-term performance ranking.

This is the main analytical benefit of the change: the dashboard makes the definition and supporting records available during investigation. It does not demonstrate that delivery delays, costs or collection times improved after implementation. No real business impact was measured.

![Sortable client results](images/ios-glass-client-performance.png)

## Design and interaction choices

The reporting area retains violet accents but uses translucent navigation and a floating toolbar above more opaque reading surfaces. Summary cards remain aligned for comparison. Glass is concentrated in the navigation so the data stays easy to read. Numbers align, chart labels use plain language, and risk is shown with a number as well as color. A client row filters the report and returns keyboard focus to its heading. The selected client, selected dates and comparison dates remain visible above the figures. Clear client filter restores the workspace totals.

The client table supports sorting by client, created count, due count, overdue count and payments. Sort state is exposed to assistive technology. Both tables use standard row and column headers. On a narrow screen, tables and the chart scroll inside named, keyboard-focusable regions; the page itself does not need horizontal scrolling. The data-table alternative makes the chart values available without relying on hover or color. Existing mobile navigation, request actions and light/dark switching are retained.

<img src="images/ios-glass-admin-mobile.png" alt="Mobile Admin summary with iOS-inspired glass styling" width="320" />

## Review it in five minutes

1. Follow the setup in [the revision notes](../REVISION-1.3.4.15.md) and choose Admin workspace. Start with Month to date; if a saved workspace has no recent records, choose a range covering its sample dates.
2. Read the date and comparison labels. Choose Activity, then open View data to inspect the chart intervals and compare the delivered total with the delivery card.
3. Choose the Clients dashboard view. Sort the client table by payments, then choose a client. Confirm the selection above the cards and open Payments marked paid to inspect the underlying records.
4. Export CSV. Read its Client filter line and select a row type before reconciling totals. Clear the client filter and confirm the workspace total returns.
5. Try custom dates with no activity, then return to the original range. Resize to mobile, open navigation and switch to Requests and back. Try the appearance switch and keyboard navigation.

## Validation and next steps

[The validation record](../VALIDATION-1.3.4.15.md) lists the automated and browser checks. No new runtime chart dependency was added. The local launcher, tests, type checking and development build were checked. Connected production reporting was not tested or deployed.

A realistic next stage is to add server-managed status history, invoice due dates and cost records, then reconcile the dashboard against accounting and request exports with a named business owner. Those additions would support historical backlog, payment aging and contribution analysis. After that, test whether administrators can correctly identify the highest-priority overdue requests and reconcile a client payment total in under two minutes. Record the baseline and follow-up task times, errors and sample size before claiming an improvement.

An accurate portfolio description is: “Extended an existing Nexora Admin dashboard with shared client filtering, delivery activity charts, sortable client reporting and reconciled CSV exports. Defined each metric's date rules, tested boundary cases and checked responsive interactions using synthetic workspace records.”
