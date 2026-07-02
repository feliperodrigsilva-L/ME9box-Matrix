# ADR-0002 — Vite + React + TypeScript over heavyweight starters

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place 2026-06-05.

## Context

After the no-backend decision (ADR-0001), the question was what stack to refactor the single-file HTML prototype into. Given the kickoff prompt ("modern frontend / backend approach") and the absence of a backend, the choice narrowed to picking a frontend toolchain.

## Chosen approach

**Vite + React 18 + TypeScript (strict mode) + Vitest.**

- **Vite** for the dev server and build pipeline. Fast HMR, minimal config, `base: './'` produces a relocatable `dist/`.
- **React 18** for the component layer. Familiar, well-supported, works on the simple drag-and-drop interactions the tool needs.
- **TypeScript strict mode** for type safety across domain logic, persistence, and components.
- **Vitest** for tests. Same config surface as Vite; fast.

Plain CSS (no Tailwind, no styled-components, no design system framework). LEGO Typewell typography (see ADR-0006).

## Design

```
src/
├── main.tsx              # React mount point
├── App.tsx               # Root component
├── domain/               # Pure logic, no React
├── persistence/          # localStorage wrapper (later unimported, see ADR-0010)
├── state/                # Reducer for the calibration roster
├── components/           # React components
├── lib/                  # Small framework-free helpers
├── styles/               # Global CSS
└── test/                 # Vitest setup
```

## Alternatives considered

**Next.js.** Would bring SSR, file-based routing, API routes, and built-in deployment patterns. **Rejected** because:

- The tool has no SSR need (no SEO, no shared URLs).
- File-based routing is overkill for a single-page tool.
- API routes require a backend, which we already decided against (ADR-0001).
- Next.js's deploy story assumes a hosting platform (Vercel typically), which is the opposite of "runs from `dist/index.html` opened from disk."

**T3 stack (Next.js + tRPC + Prisma).** Same problems as raw Next.js, plus a database we don't have.

**SvelteKit, Solid, Qwik.** All viable. **Rejected** in favor of React because Felipe's familiarity with React reduces the maintenance cost of the choice (charter invariant: "maintain it"). The tool's simplicity does not exercise any feature that would distinguish these frameworks from React.

**No framework — vanilla JS in modules.** Closest to the prototype's posture. **Rejected** because TypeScript strict mode + a component model produces a more maintainable codebase, and the tool's interaction surface (drag-and-drop, modal, forms, dynamic grid) is enough that React's render/state model earns its weight.

**Create React App.** Deprecated by the React team. Not viable.

## Consequences

**Positive:**

- Fast dev experience (Vite HMR).
- Type safety catches the kind of bugs that can produce wrong calibrations silently.
- Tests in Vitest run against domain logic directly without mounting React.
- `dist/` runs from disk; no server required for distribution.

**Negative / trade-offs:**

- A new contributor needs to know React + TypeScript + Vite. None are obscure, but the prototype was approachable as raw HTML/JS to anyone who could read a `<script>` tag.
- The codebase is now ~30 small files instead of one big one. Trade-off accepted: testability and module boundaries outweigh the discoverability of a single file.
- Tooling churn risk: Vite, React, TypeScript all evolve. The tool may need stack-update work every year or two.

## Decisions

- The stack is locked at Vite + React 18 + TypeScript strict + Vitest.
- Plain CSS, no styling framework. (Visual decisions belong to ADR-0005, ADR-0006, ADR-0007.)
- The `src/` layout above is the canonical structure.
