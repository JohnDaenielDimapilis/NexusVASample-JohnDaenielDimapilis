# Nexora 1.3.4.14 — relay logo

Replaced the block-N logo with a rounded, interlocking ribbon symbol and a new outlined wordmark. The violet and pale teal symbol matches the existing glass workspace. Separate light/dark wordmarks use the same dimensions and retain the symbol's colors.

Updated sign-in, all shared role sidebars, the connected privacy workspace header, SVG favicon, ICO fallback and touch icon. Removed the inherited monochrome logo filter. Added explicit light/dark scheme metadata while preserving the existing saved appearance behavior. The logo assets and usage notes are in the [brand guide](docs/BRAND.md).

Open **Open Nexora.cmd** or run `npm run dev`, then visit **http://127.0.0.1:5194/**. The existing synthetic dataset, role permissions and calculations are unchanged. This remains a local demo with simulated payments. Previous revisions remain in Git history.

## Validation

- `npm run check`: all **112 tests across ten files passed**, followed by TypeScript checking and the development build.
- Visually checked the symbol at 16, 24, 32, 48 and 96px; checked sign-in and Admin, Client and Assistant sidebars in light/dark mode.
- Checked mobile navigation at 320px and 390px, including opening and closing the drawer. The logo retained its aspect ratio, stayed within the menu and loaded without a color filter.
- Confirmed all six referenced SVG/icon routes returned HTTP 200 with appropriate content types. The privacy header's theme binding was inspected in source; connected privacy accounts were unavailable for live testing.
- SVGs contain outlined artwork with no external font, script or image dependency. Supplied PNGs and ICO entries were checked for their expected dimensions.
- `git diff --check` passed. The existing approximately 526kB main-bundle warning remains; the build succeeds.

This focused logo review supplements the [broader glass-design validation](VALIDATION-1.3.4.13.md). Physical iOS/Safari testing was unavailable. No production deployment or full business-workflow regression was performed.
