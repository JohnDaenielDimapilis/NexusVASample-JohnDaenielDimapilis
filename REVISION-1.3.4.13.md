# Nexora 1.3.4.13 — iOS-inspired glass workspace

This revision redesigns the existing Nexora application with frosted navigation, a floating toolbar, pill controls and quiet reading surfaces. Open **Open Nexora.cmd** or run `npm run dev`, then visit **http://127.0.0.1:5193/**. Choose a demo role; no credentials are needed.

## Design choices

The glass effect is concentrated in the sidebar and toolbar so it establishes the visual direction without competing with business records. Charts, tables, forms, drawers and dialogs use more opaque surfaces. Static violet, blue and teal light washes supply depth without continuous animation. System fonts give Apple devices their native typeface while retaining readable Windows fallbacks. No Apple logo, proprietary font file or new runtime dependency is included.

Light mode uses mist `#F1F4FA`, ink `#182033`, violet `#7358D6`, blue `#3478F6` and teal `#23856D`. Dark mode has its own text, surface and control tokens. Rounded panels, segmented tabs, stronger input outlines and visible keyboard focus carry across Admin, Client and Assistant pages, sign-in and the privacy notice.

The 900px navigation breakpoint retains the existing mobile behavior. A skip link moves keyboard focus to the page heading. Adjacent-month calendar dates remain readable, and labeled calendar navigation buttons use text glyphs instead of unlabeled nested images. Solid colors are the base fallback when backdrop filtering is unavailable. Reduced motion, reduced transparency, increased contrast and forced colors receive explicit treatments.

## Implementation

`public/ios-glass.css` is the scoped theme. The stylesheet is deliberately linked at the end of each HTML body so it follows the archived application styles in both Vite development and compiled output. Earlier theme files remain available in Git history and the existing architecture is retained. New design overrides are scoped to `data-design="ios-glass"`.

The request, payment, attendance and reporting calculations are unchanged. The existing synthetic dataset remains available: 1,229 requests, 24 clients, 12 assistants, 2,409 payments and nine analysis CSVs. This remains a browser-local demo with simulated payments; this revision adds no external integration or production deployment.

See [validation and review findings](VALIDATION-1.3.4.13.md), the [portfolio case study](docs/PORTFOLIO-DASHBOARD.md) and [data guide](data/demo/README.md).
