# Validation — NexusVA 1.3.4.10

Validated locally on December 15, 2026, using a fresh GitHub clone, Node.js, the browser-local demo and Chromium controlled with Playwright CLI. The unmodified baseline passed 101 tests before the dashboard changes.

## Automated checks

- `npm ci`: installed dependencies successfully; npm reported zero audited vulnerabilities at installation time. No dependency versions were added for this revision.
- `npm run check`: 107 tests passed across nine files, followed by TypeScript checking and the development build.
- Six new tests cover shared client scoping of requests/payments/attendance without source mutation; contiguous chart intervals and inclusive dates; leap-day and year boundaries; client totals and missing profiles; empty delivery denominators; and CSV filter metadata with spreadsheet-formula neutralization. The CSV checks include the new request-creation row type.
- `git diff --check`: no whitespace errors.

## Browser observations

| Check | Observed result |
| --- | --- |
| New demo default | Month to date; comparison dates displayed explicitly |
| All clients, December 1–15 demo | $2,665 in seven Paid records; six deliveries, five on time; seven requests due |
| Studio North, same dates | $1,410 in four Paid records; three deliveries; eight requests created; four requests due |
| Payment details | The four amounts were $350, $480, $400 and $180; total $1,410 |
| Downloaded CSV | Parsed independently with Python's CSV reader: Studio North filter line; four payment rows totaling $1,410; eight request_created, three delivery and four due-request rows |
| Client drill-down | Updated totals, chart, client table and existing panels; keyboard focus returned to Business overview |
| Clear client filter | Restored $2,665 workspace total |
| Table sorting | Payment column switched between descending and ascending; aria-sort updated |
| Chart View data | Opened the eight date intervals for the tested month-to-date range; Hide data closed it |
| Reversed custom dates | Apply dates disabled and validation message shown |
| Empty range, January 2, 2027 | No deliveries and no client activity shown; original period restored successfully |
| Page widths | At 320, 390, 768 and 1440 pixels, document scroll width equaled the viewport width |
| Narrow chart/table | At 390px, chart content scrolled within a 310px region; table content scrolled within a 308px region; page width stayed 390px |
| Mobile navigation | Opened navigation, went to Requests, reopened navigation and returned to Overview; menu closed on navigation |
| Appearance | Reviewed desktop light/dark and mobile dark screenshots |
| Client and VA smoke checks | Existing role dashboards opened after switching through the account menu |
| Browser console | No error-level messages during the final checked demo flow |

Screenshots retained in [docs/images](docs/images). The before screenshot uses the original full-month filter. Desktop after and client-table captures use the same full month; dark/mobile examples use month to date. A changed date filter changes the underlying group of records; screenshot differences are not evidence of better business performance.

## Limitations

Vite reports a main JavaScript chunk above 500 kB: approximately 516 kB minified after this revision, compared with approximately 507 kB in the baseline. Both development builds completed. Code splitting is a future performance task; no speed improvement is claimed.

This is local demo verification, not a production deployment or a complete accessibility audit. Supabase reporting, production credentials, live payments, other browsers and real business data were not tested. Browser-local time tracking retains its existing limitations. Existing test coverage does not imply that every application workflow was manually retested.
