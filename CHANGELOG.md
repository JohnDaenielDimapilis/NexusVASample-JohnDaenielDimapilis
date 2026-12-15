# Change log

Versions describe the application source. A release does not deploy the app.
Payments remain simulated throughout Prototype 1.

## Test Version 1.3.4.15 - 2026-12-16

- Split long dashboards into focused views while retaining shared metric/date/client rules and the glass design.
- Paginated the board archive, attendance, client history, client reporting, assistants and templates; added mobile stage/client pickers and direct page selection.
- Added expandable mobile filters and native disclosures, compact spacing, responsive chart geometry and table row-count controls.
- Kept saved preferences in form submissions and preserved page selection during refreshes of the same records. Local preview uses port 5195; see the measured validation notes.

## Test Version 1.3.4.14 - 2026-12-16

- Replaced the logo with the Nexora relay symbol and new light/dark wordmarks across sign-in, role navigation, privacy header and browser icons.
- Added vector/PNG downloads, ICO fallback, touch icon and brand usage notes. Removed the monochrome logo filter and checked mobile/theme behavior.
- Retained the glass design and application behavior. Local preview uses port 5194.

## Test Version 1.3.4.13 - 2026-12-16

- Redesigned Nexora with iOS-inspired frosted navigation, floating toolbar, system typography and rounded controls across all demo roles.
- Added readable light/dark tokens, keyboard skip navigation and contrast/motion/transparency fallbacks.
- Reviewed 33 role/page combinations in light mode, representative dark/mobile surfaces and dialogs; corrected calendar, contrast and inherited-style issues.
- Retained the synthetic dataset, reporting calculations and demo boundaries. Local preview uses port 5193; see revision and validation notes.

## Test Version 1.3.4.9 - 2026-11-15

- Removed the shared Workspace/current-page breadcrumb while retaining mobile navigation, existing header layout and functionality.
- Created a separate local revision on port 5189; previous versions preserved.

## Test Version 1.3.4.8 - 2026-11-15

- Made existing notifications actionable with validated record destinations, persistent read/unread controls, reversible dismissal and ownership enforcement.
- Retained existing appearance and data architecture; added keyboard/touch behavior, automatic-update reconciliation and save-failure feedback.
- Added a notification-only migration and local/domain/database regression checks. No external database migration or deployment was performed.

## Test Version 1.3.4.1 — 2026-11-14

- Created a separate additive revision of the preserved 1.3.4 base, with an independent local launcher on port 5181 and display version 1.3.4.1.
- Added Operations watch to Admin overview: current timer status, time reviews, overdue requests, and unassigned work derive from actual local records.
- Added task-linked assistant timers, automatic time entries, scheduled clock-out, explicit breaks, idle pauses, connection/sleep flags, and timestamp-based reconciliation.
- Added admin attendance roster, filtered time summaries, CSV export, work explanations, bounded correction requests, separate correction approval, and locked approved entries with action history.
- Added a role-scoped work board, admin client directory, and six client request templates that reuse the existing request form and workflow.
- Kept existing request, message, document, payment, calendar, theme, and privacy-review behavior. Attendance stays in a new local storage namespace and does not change the existing workspace schema.
- Added access and timer tests, screenshot-informed reference notes, and a researched plan for server-authoritative attendance before real use.

## Unreleased

- Test Version 1.3.4 adds case-based conversation review, historical schedule review, administrative audit, and explicit privacy roles and permissions in additive Supabase migrations.
- Admin direct message, live calendar, and request attachment paths are removed. Client and VA calendars gain a compact Nexus-branded layout with day, week, month, edit, reschedule, and no-show actions.
- The privacy notice, agreement draft, and Privacy Impact Assessment working record document the controls and decisions pending organizational review.
- Test Version 1.3.3 groups navigation by role and clarifies active pages.
- Admins can inspect request-intake bars, open the matching date-filtered requests, and export selected request summaries.
- Requests show clearer filter feedback; table sorting and clickable rows have improved keyboard behavior.
- Reduced decorative dashboard card effects while retaining the Nexus visual system and Version 1.3.2 scrolling behavior.

## 0.2.0 — 2026-11-02

- Restored the original purple workspace design with clearer labels and less decorative clutter.
- Applied Montserrat across the application.
- Established `develop` for daily changes and `main` for tested releases, preserving the original prototype tags and design history.
- Separated development and production configuration and build folders.
- Added checks for missing production settings, unsafe browser keys, and reuse of a configured development database.
- Displayed the app version and environment at sign-in and in the workspace; hover the version for the Git revision.
- Added GitHub checks for tests, type checking, and both build configurations.

## 0.1.0 — 2026-10-29

Original **Prototype 1**, preserved by the `prototype-1` tag and release.

- Client, assistant, and administrator workspaces with browser-local demo accounts.
- Service requests, assignment, messaging, appointments, document uploads, simulated payments, delivery, star feedback, and audit logs.
- Supabase Auth, database, private Storage, and optional Resend integration.
