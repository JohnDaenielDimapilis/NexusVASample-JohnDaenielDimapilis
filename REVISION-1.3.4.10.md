# Revision 1.3.4.10 — Portfolio operations dashboard

This revision improves the Admin overview of the existing NexusVA workspace. It adds a request-and-delivery activity chart, an accessible chart data table, a sortable client performance table and a client filter shared by the report, details and CSV export.

The first visit now opens **Month to date**. Existing saved date preferences remain valid. Previous-period dates appear beside the report summary so comparisons can be interpreted correctly. The CSV includes the client selection and a `request_created` row type so the new activity counts can be checked against the source records.

The dashboard uses flatter reporting surfaces and aligned numbers while retaining NexusVA's purple identity, light and dark modes, and existing request actions. The new layout and styles are limited to the Admin overview. Client and VA dashboards retain their workflows. Shared application edits only update the version labels.

## Run this revision

Use Node.js 22.18 or later:

```powershell
npm ci
npm run start:local
```

Open <http://127.0.0.1:5190/> and choose **Admin workspace**. On Windows, **Open Nexus VA.cmd** starts the server and opens the page. The launcher uses a new port and checks the revision before reusing a running server. Development uses the existing local demo configuration; no credentials are needed for this demo.

Earlier revisions remain available through their existing Git history and release documents; other local copies were not edited. This source checkout does not contain nested copies of every earlier release.

See [the case study](docs/PORTFOLIO-DASHBOARD.md) for metric definitions and a review walkthrough, and [validation](VALIDATION-1.3.4.10.md) for checks and limitations. Payments are simulated and records are browser-local in demo mode. This revision does not deploy the app or change an external database.
