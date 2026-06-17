# 9-Box Talent Matrix

A single-user calibration tool for talent reviews. Each manager (SEM) places their team on a 3×3 grid; a points budget (4 × eligible headcount) prevents grade inflation by making "everyone above On Target" mathematically impossible without offsetting someone below.

This is a refactor of an earlier single-file HTML prototype into a maintainable React + TypeScript codebase.

## Status

v0 functionally complete. Calibration session and Department session both shipping; CSV export and unified-CSV import / re-export both working. Planning artifacts live outside this repo for license-separation reasons; see the Planning artifacts section below.

The original prototype is preserved at [`reference/prototype.html`](./reference/prototype.html) for visual parity checks during development.

## Stack

- **Vite** + **React 18** + **TypeScript** (strict mode).
- **No persistence.** Both Calibration and Department sessions are session-only — closing the tab discards everything. The CSV export is the only durable artifact the tool produces. (See planning artifacts: charter Amendment 2026-06-10.)
- **Vitest** + **@testing-library/react** for tests.
- **Plain CSS** with a LEGO-Connect-aligned palette and **LEGO Typewell** typography (font files are not committed; see [`public/fonts/README.md`](./public/fonts/README.md)).
- **No backend.** CSV export/import is the cross-SEM collaboration model; HR data never leaves the user's machine except via deliberate CSV download.

## Development

```bash
npm install
npm run dev          # Vite dev server with HMR (default http://localhost:5173)
npm test             # Vitest in watch mode
npm run test:run     # Vitest one-shot
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint
npm run build        # Production build into dist/
npm run preview      # Preview the production build
```

`vite.config.ts` sets `base: './'` so a built `dist/` folder runs by opening `dist/index.html` directly from disk (file://). No server required, matching the prototype's deployment-free property.

## Project layout

```
9box-matrix/
├── index.html              # Vite entry point
├── public/
│   └── fonts/              # LEGO Typewell .otf files go here locally; not committed
├── reference/              # Original prototype, kept for visual parity (not built/deployed)
│   └── prototype.html
├── src/
│   ├── main.tsx            # React mount point
│   ├── App.tsx             # Root component
│   ├── domain/             # Pure logic — band math, budget, trend, CSV, session model. No React.
│   ├── persistence/        # localStorage wrapper — present but unimported (kept for archaeological reference)
│   ├── state/              # Reducer for the calibration roster
│   ├── components/         # React components
│   ├── lib/                # Small framework-free helpers (CSV download)
│   ├── styles/             # Global CSS (palette, typography, layout primitives)
│   └── test/               # Vitest setup
├── package.json
├── tsconfig.json
├── vite.config.ts
└── eslint.config.js
```

Discipline: **`src/domain/` imports nothing from React.** Components import from domain, never the other way around. This keeps the scoring, budget, trend-flag, and CSV logic testable in isolation and ports cleanly to any other UI later.

## Invariants (do not regress)

These behaviors are locked. If a refactor decision threatens any invariant, the invariant wins. Full list in the refactor charter (planning artifacts); the load-bearing ones:

- **5 bands** determined by Potential + Performance sum (2–6). LEGO's existing classifications.
- **Budget = 4 × eligible headcount.** Configurable constant; default is 4 and the math is non-negotiable.
- **Over-budget allowed, not blocked.** Red bar means rebalance, not error.
- **n/a clears placement** and is excluded from budget. Drag back into a cell to re-include.
- **Trend flag suppressed** when there is no prior rating, or when either prior or current is n/a. New joiners never read as fake improvements.
- **CSV is the handoff.** Aggregation across SEMs happens in Excel/Sheets, not in the app. Department session can re-export the unified CSV after a cross-team rebalance — the file round-trips back into the importer losslessly.
- **Light-touch LEGO visual posture.** LEGO-Connect-aligned band palette and LEGO Typewell typography; small brick-stud accent on cells; warm paper background as a calming counterweight.

## Planning artifacts

Strategic and architectural documents (refactor charter, amended product epics 1–11, unification spreadsheet spec, decision log) live **outside this repo** at `~/Dev/9box-matrix-docs/`. They contain LEGO-internal context and are intentionally not published with the code.
