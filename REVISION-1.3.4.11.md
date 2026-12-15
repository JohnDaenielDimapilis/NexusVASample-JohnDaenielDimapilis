# Revision 1.3.4.11 — Nexora branding

The portfolio application is now named **Nexora**. A new vector wordmark and N symbol replace the previous logo on sign-in, workspace navigation, privacy oversight and the browser icon. The interface, report headings, CSV filenames, demo profile labels and local launcher use Nexora. The dashboard's layout, metrics, role permissions and workflows are retained.

Run `npm ci`, then `npm run start:local`, or open **Open Nexora.cmd** on Windows. Visit <http://127.0.0.1:5191/> and choose Admin workspace. The new test revision uses its own port. Saved browser data belongs to its original origin/port; existing storage keys and database identifiers have not been renamed or cleared. Legacy company names are mapped to Nexora for display. Connected account email addresses and existing historical records are not rewritten.

Editable vector assets are [the wordmark](public/nexora-wordmark.svg) and [the browser icon](public/nexora-mark.svg). The old image assets remain in the source history and are no longer used by the interface. The GitHub repository and portfolio branch names retain their existing URLs.

The screenshots in the current README and case study have been refreshed for Nexora. The original reconciliation example and older release notes remain identified as historical records. See [validation](VALIDATION-1.3.4.11.md). Demo payments remain simulated; no external database change or deployment is included.
