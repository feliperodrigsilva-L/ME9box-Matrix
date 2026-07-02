# 3. Prerequisites (Gating)

These are entry conditions for v0 itself. They are not NFRs.

- **P-1. LEGO Typewell font license posture.** The app uses the LEGO Typewell typography stack (six font files in the regular cut plus Condensed Bold). For local-only v0 deployment (each user opens `dist/index.html` from their own machine), the `local()` fallback in CSS picks up the system-installed fonts on LEGO-managed laptops without distributing the `.otf` files. **Distribution of the `.otf` files (e.g., hosting a built `dist/` on any shared surface where users may not have the font installed) requires confirmation that LEGO's font license permits public distribution.** v0 does not ship with the font files committed to the code repository. Owner: Felipe.

- **P-2. Demo data for testing the unified-CSV import.** Felipe needs at least two synthetic per-SEM CSV exports merged into a unified file (with the added `SEM` column) to demonstrate the department-session flow. The unification spec (`unification-spreadsheet-spec.md`) is the operator guide; the demo data itself is not committed but is reproducible. Owner: Felipe.
