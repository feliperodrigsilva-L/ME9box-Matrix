# Fonts (intentionally empty in version control)

The app uses LEGO Typewell (Regular, Italic, Medium, Bold, BoldItalic, plus Condensed Bold). The `.otf` files are corporate-licensed and **not committed** to this repository — see `.gitignore`.

`src/styles/global.css` declares each `@font-face` with a `local()` fallback, so any LEGO-managed machine with Typewell installed system-wide will render correctly. Machines without the font fall back to the system sans-serif stack.

## To run with the actual font files locally

Drop the following files into this directory (typically copied from `/Library/Fonts/Managed/` on a LEGO Mac):

- `LEGOTypewell-Regular.otf`
- `LEGOTypewell-Italic.otf`
- `LEGOTypewell-Medium.otf`
- `LEGOTypewell-Bold.otf`
- `LEGOTypewell-BoldItalic.otf`
- `LEGOTypewellCondensed-Bold.otf`

The `.gitignore` rules will keep them out of any commit.

## Open licensing question

Hosting a built `dist/` of this app on any shared surface where users do not already have LEGO Typewell installed requires confirmation that the font license permits distribution. Until that's resolved, ship-from-disk only — see refactor charter Amendment 2026-06-05 (full Typewell adoption).
