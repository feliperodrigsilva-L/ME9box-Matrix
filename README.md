# 9-Box Talent Matrix

A single-user calibration tool for talent reviews. Each manager (SEM) places their team on a 3×3 grid; a points budget (4 × eligible headcount) prevents grade inflation by making "everyone above On Target" mathematically impossible without offsetting someone below.

This is a refactor of an earlier single-file HTML prototype into a maintainable React + TypeScript codebase.

## Status

Refactor in progress. See planning artifacts (kept outside this repo) for context:

- **Refactor charter** — invariants, scope, what changes vs. what stays.
- **Amended product epics** — Epics 1–11 with acceptance criteria.
- **Unification spreadsheet spec** — operator guide for merging per-SEM exports into the unified CSV that Department mode imports.

The original prototype is preserved at [`reference/prototype.html`](./reference/prototype.html) for visual parity checks during development.

## Stack

- **Vite** + **React 18** + **TypeScript** (strict mode).
- **localStorage** for persistence (Calibration mode only — Department mode is session-only by design).
- **Vitest** + **@testing-library/react** for tests.
- **Plain CSS** with the prototype's warm/serif palette (Fraunces + Hanken Grotesk via Google Fonts). No styling framework, no design system.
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
├── public/                 # Static assets served at root
├── reference/              # Original prototype, kept for visual parity (not built/deployed)
│   └── prototype.html
├── src/
│   ├── main.tsx            # React mount point
│   ├── App.tsx             # Root component
│   ├── domain/             # Pure logic — band math, budget, trend, types. No React.
│   ├── persistence/        # localStorage wrapper + versioned migrations
│   ├── components/         # React components (one folder per component)
│   ├── styles/             # Global CSS (palette, typography, layout primitives)
│   └── test/               # Vitest setup
├── package.json
├── tsconfig.json
├── vite.config.ts
└── eslint.config.js
```

Discipline: **`src/domain/` and `src/persistence/` import nothing from React.** Components import from domain/persistence, never the other way around. This keeps the scoring logic and storage layer testable in isolation and ports cleanly to any other UI later.

## Invariants (do not regress)

These behaviors are locked. If a refactor decision threatens any invariant, the invariant wins. Full list in the refactor charter; the load-bearing ones:

- **5 bands** determined by Potential + Performance sum (2–6). LEGO's existing classifications.
- **Budget = 4 × eligible headcount.** Configurable constant; default is 4 and the math is non-negotiable.
- **Over-budget allowed, not blocked.** Red bar means rebalance, not error.
- **n/a clears placement** and is excluded from budget. Drag back into a cell to re-include.
- **Trend flag suppressed** when there is no prior rating, or when either prior or current is n/a. New joiners never read as fake improvements.
- **CSV is the handoff.** Aggregation across SEMs happens in Excel/Sheets, not in the app.
- **Visual design** (warm paper background, Fraunces + Hanken Grotesk, band color palette) is preserved from the prototype.
