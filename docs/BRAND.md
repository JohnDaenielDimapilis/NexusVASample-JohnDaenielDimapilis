# Nexora relay identity

The new symbol uses two rounded, interlocking ribbons to suggest a handoff between people. Together they form an abstract N. A violet glass tile connects the mark to the workspace design; a pale teal ribbon adds a small point of distinction. The lowercase wordmark uses lighter, geometric lettering.

![Nexora logo in light and dark settings](images/nexora-relay-logo.png)

## Assets

| File | Use |
| --- | --- |
| [Light-surface wordmark](../public/nexora-wordmark.svg) | Dark lettering with the colored symbol, for light surfaces |
| [Dark-surface wordmark](../public/nexora-wordmark-dark.svg) | Light lettering with the same symbol, for dark surfaces |
| [Vector symbol](../public/nexora-mark.svg) | Browser icon and compact branding |
| [512px transparent PNG](../public/nexora-mark.png) | Presentations and tools that require a raster image |
| [Browser fallback](../public/favicon.ico) | 16px and 32px ICO entries |
| [Touch icon](../public/apple-touch-icon.png) | 180px PNG |

The symbol geometry was drawn for this revision. The Bahnschrift wordmark lettering is converted to vector outlines; no font download or installed font is required to display the SVGs. The two wordmarks share identical geometry and dimensions (287 × 64), so changing themes does not shift the layout.

Use the full wordmark at 139px or wider in the current interface. Use the symbol for smaller placements; it was visually checked at 16, 24, 32, 48 and 96px. Keep the aspect ratio and leave clear space around it. Use the dark-surface variant on dark backgrounds. Do not apply a CSS tint or inversion filter to the entire image, because that removes the symbol's colors.

The application binds the wordmark to its existing appearance setting, including saved overrides. Browser favicon URLs include the logo revision to reduce stale-icon caching. Older marks and screenshots remain in Git history.
