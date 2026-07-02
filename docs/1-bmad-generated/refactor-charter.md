---
title: "Refactor Charter: 9-Box Talent Matrix"
status: draft
created: 2026-06-05
updated: 2026-06-05
owner: Felipe
related:
  preread: "~/Downloads/nine-box-preread.md"
  epics: "~/Downloads/nine-box-product-epics.md"
  prototype: "~/Downloads/nine-box-matrix (1).html"
  decision_log: ".decision-log.md"
---

# Refactor Charter: 9-Box Talent Matrix

## What this document is

A short engineering charter for refactoring the existing 9-Box Talent Matrix prototype into a maintainable codebase, plus adding one new capability (CSV import for department-level overview).

This is not a product brief — the product thinking is already settled across three companion documents:

- **`nine-box-preread.md`** — manager-facing strategic narrative (why we evaluate with bias, how this fits LEGO's existing M&E calibration). Stays canonical.
- **`nine-box-product-epics.md`** — engineering spec, 10 epics with acceptance criteria. Stays canonical for product behavior; epic 8 (Persistence) needs a small amendment to cover CSV import. Epic 9 (Export) is unchanged.
- **`nine-box-matrix (1).html`** — single-file working prototype. The reference implementation. The refactor preserves its behavior and visual design; it changes only its internals.

This charter lives next to those documents and points at them. It does not duplicate their content.

## Why refactor

The prototype works and the strategy is settled. What's missing:

- **Maintainability.** A single 446-line HTML file with inline `<style>` and `<script>` is fine for a working prototype, painful for ongoing iteration. Type errors are silent. Logic and rendering are intertwined. Tests don't exist.
- **One new capability.** Department-level overview requires importing a unified CSV (the merged result of every SEM's individual export) back into the tool for read-only viewing. The prototype only exports.

The refactor solves both at once. Anything beyond those two outcomes is out of scope.

## Invariants — what does NOT change

The following product behaviors are locked. The refactor must preserve them exactly. If a refactor decision threatens any invariant, the invariant wins.

- **The 5-band classification model.** Bands are determined by Potential + Performance sum (2–6), per the table in `nine-box-product-epics.md`. The five bands plus n/a are LEGO's existing classifications and do not change.
- **The 4-points-per-eligible-employee budget.** The constant exists deliberately so that an all-On-Target team spends to zero — promoting anyone above On Target requires offsetting someone below. This balance point is the product's reason for existing. Configurable in code, but the default is 4 and the math is non-negotiable.
- **Over-budget allowed, not blocked.** Going over turns the bar red and tells the user by how much. There is no hard wall. Red means "rebalance," not "broken."
- **n/a clears placement and is excluded from budget.** Marking someone n/a removes any prior placement and removes them from the budget calculation. Dragging an n/a person back into a cell clears their n/a status.
- **Trend flag suppression on no prior rating.** A new joiner with no recorded prior classification gets no flag — never reads as a fake improvement. Same when either the current or prior is n/a.
- **CSV is the handoff.** Department-level aggregation happens externally (Excel/Sheets), not in the app. The tool's role is per-SEM calibration; the CSV roundtrip is the architecture.
- **No backend, no auth, no server-side persistence.** Single-user, browser-local tool. `localStorage` is the persistence layer. Each SEM works in their own browser. HR data never leaves the user's machine except via deliberate CSV export.
- **Visual design.** The warm/serif typography (Fraunces + Hanken Grotesk), the band color scheme (Extraordinary deep green / Great fresh green / On Target mustard / Partially Meets terracotta / Below brick-red / n/a stone), and the layout (bench left, grid right, budget bar top, summary bottom) are deliberate product decisions, not throwaway prototype choices. Preserve them in the refactor.

  **Amendment 2026-06-05 — selective state-color adoption.** State colors (over-budget, healthy under-budget, at-zero warning, trend-up "Improved", trend-down "Declined", danger ghost buttons) are pulled onto LEGO Connect / Enterprise design-system tokens (`support-negative` / `support-positive` / `support-warning`). The rationale is that these are *state* semantics (error, success, warning, direction) rather than *product* semantics (the band a person lives in), so they belong on the org-wide palette every other LEGO tool uses. The bespoke band palette and warm paper / Fraunces are preserved unchanged because they carry product meaning the design system's neutral surface and corporate colors do not. Implementation: design-system token values are hardcoded in `src/styles/global.css` until the live `@lego/connect-theme-*` package is available; aliased via `--state-*` variables so consumers reference state semantics, not raw tokens, and the future swap is one-place.

  **Amendment 2026-06-05 — cell-name layer + LEGO Typewell (inspiration only).** A second descriptive taxonomy is added on top of the 5-band classification: each of the 9 cells gets an archetype name (Potential Gem / High Potential / Top Talent — placeholder; Inconsistent Performer / Key Players / High Performer; Under Performer / Effective Performer / Strong Performer). The band classification still drives the budget math and the legend; cell names are display-only secondary text shown under the band label. Eight names are taken verbatim from the LEGO Connect calibration reference slides; the 3:3 cell name ("Rising Star" in the reference) was rejected and uses "Top Talent" as a working placeholder until a canonical name is chosen — flagged with a TODO in `src/domain/cellNames.ts`. LEGO Typewell Condensed Bold is registered for this single new surface only; Fraunces remains the heading face and Hanken Grotesk remains the body face. The font file is shipped from `public/fonts/`. Open question: hosting the built `dist/` on any shared surface in Phase 2+ requires a check that LEGO's font license permits public distribution of the `.otf`.

  **Amendment 2026-06-05 — full Typewell adoption (supersedes the Fraunces + Hanken Grotesk invariant).** Both Fraunces and Hanken Grotesk are removed. LEGO Typewell becomes the entire typography stack — Regular for body, Medium and Bold for emphasis, Italic and BoldItalic for italics, plus the Condensed Bold cut already registered for the cell-name layer. The Google Fonts CDN dependency is dropped from `index.html`; all six font files (~830 KB combined) are self-hosted from `public/fonts/`. The charter's earlier framing of "warm/serif typography (Fraunces)" as an invariant is explicitly retired by this amendment — the warm paper background and bespoke band palette remain locked, but the typography choice has been re-decided. Rationale: the tool reads as a LEGO Connect product end-to-end, which is the right product positioning for a calibration tool that lives inside LEGO. The "thoughtful HR tool, not corporate dashboard" framing the original Fraunces choice carried is superseded by "thoughtful HR tool *that looks like LEGO,* not generic corporate dashboard." The font-license open question now applies to the full family, not just one weight.

  **Amendment 2026-06-05 — light-touch palette swap + brick-stud accent (supersedes the bespoke band palette invariant).** The bespoke band palette (mustard / terracotta / sage / brick-red) is replaced by colors aligned to the LEGO Connect calibration reference: bright blue for Extraordinary (3:3), dark green for Great, light green for On Target, amber for Partially Meets, strong red for Below Expectations. n/a stays stone. Each band aliases the matching `--ds-color-support-*` token so the band palette and state palette share a single visual vocabulary. **Light-touch on purpose:** the warm paper background stays as a calming counterweight; the LEGO geometry shows up as a subtle brick-stud accent (a small bump on the top edge of each cell and each legend swatch via a pseudo-element) rather than turning every cell into a full LEGO-brick silhouette. The cell body remains a rounded rectangle. **One semantic conflict resolved:** the strong red is now used by both Below Expectations (band) and any "bad" surface (the over-budget bar, the danger ghost button) — to keep them visually distinguishable, state-negative was re-aliased to the *muted* support-negative variant (`rgb(255, 85, 79)`) while the Below band uses the *default* (`rgb(221, 0, 0)`). Two different "bad" with different intensities. Rationale: the brighter, more universally-readable palette aligns with how LEGO managers see calibration in every other LEGO tool; the brick-stud accent says "LEGO" without the toy-like risk of bricks-as-cell-geometry; keeping the warm paper background prevents the brighter palette from reading as corporate dashboard.

  **Amendment 2026-06-10 — persistence removed; bench becomes full roster (supersedes Epic 8 persistence + the bench-as-unplaced presentation).** Two product decisions land in this amendment:

  1. **Persistence is removed.** The `localStorage` layer is no longer read or written by the app. Calibration data is session-only, just like the department session has always been. Closing the tab discards everything; the user exports CSV to preserve work across sessions. The persistence module (`src/persistence/storage.ts`) and its tests stay on disk but are not imported — orphaned `ninebox-v3` / `v2` / `v1` keys in user browsers remain readable if persistence is ever reintroduced. Charter's earlier framing of "Calibration mode persists; Department mode is session-only" is retired — both are session-only now. The CSV export is the only durable artifact the tool produces. Trade-off accepted: a SEM who closes the tab mid-calibration without exporting loses work. Mitigation: footer copy now warns this; exporting is the primary save gesture.

  2. **The bench becomes a full roster view.** A placed person now appears in both the bench panel and the grid cell simultaneously. The bench shows everyone added to the session (placed, unplaced, n/a), with a current-placement badge and trend flag on each row, so a SEM can scan one column and see everyone's current state vs. last cycle without having to find each person on the grid. Drag-and-drop semantics are preserved: dragging a row to a cell (re)places, dragging to the bench drop zone unplaces. The header label changes from "The bench" to "Roster" because "bench" no longer captures the panel's job. Export contract unchanged — Unplaced and placed members serialize identically to before.

## What changes

### 1. Architecture: single HTML → modular FE app

- **Stack:** Vite + React + TypeScript. Statically built; deployable as a `dist/` folder served from anywhere (internal SharePoint, GitHub Pages, opened directly from disk).
- **No backend.** No deploy pipeline beyond `npm run build`.
- **Persistence:** continue using `localStorage`. Migrate the existing schema with a versioned key (the prototype already has `STORE_KEY='ninebox-v3'` and reads `ninebox-v2` / `ninebox-members-v1`). Preserve that migration path.
- **State management:** plain React state + a small reducer. No Redux, no Zustand. The state shape is small (an array of members + the editing modal id) and doesn't earn a state library.
- **Styling:** plain CSS or CSS Modules with the existing CSS-variable palette (`--paper`, `--ink`, band colors). No Tailwind, no design system. The visual design is already chosen — port it, don't redesign it.
- **Testing:** Vitest. Unit-test the band-determination math, budget calculation, trend-flag logic, CSV serialize/parse. No E2E for the refactor.
- **Linting:** ESLint flat config + Prettier defaults. TypeScript strict mode.

### 2. New capability: CSV import for department-level overview

- **Mode separation.** The app gains a second mode: **Calibration mode** (default — what the prototype does today) and **Department mode** (read-only view of an imported unified CSV).
- **Mode entry.** A clear toggle or a separate route — refactor decides which. Department mode is reached by importing a CSV; if no CSV is loaded, only Calibration mode is available.
- **Department CSV shape.** Same columns the existing export produces (Name, Role, Last Cycle, Potential, Performance, Cost, Classification, Change vs Last), with one additional column added at unification time: **`SEM`** (or "Manager", "Team Lead" — TBD) identifying which calibration each row came from. The unification step (in Excel/Sheets) adds this column; the import step expects it.
- **Department view.** Read-only. Renders the same 9-box grid but populated from the unified CSV, plus a per-SEM filter, plus the existing distribution summary expanded to show department totals. **No editing in Department mode.** No re-export. The user closes their browser when done; the imported data does not persist (`localStorage` keeps Calibration mode data only).
- **Validation.** Bad CSV (missing columns, malformed rows, classifications outside the 5+n/a set) shows a clear error and refuses to load — does not partially render. Same posture as `epic-to-adr` PRD's FR-2/FR-3.
- **Out of scope for v1 of import:** editing the unified data, re-exporting from Department mode, drill-down into a specific SEM's full bench, side-by-side cross-SEM comparison views. Add later if needed.

### 3. Epics doc amendment

Two small amendments to `nine-box-product-epics.md`:

- **Epic 8 (Persistence)** — note that `localStorage` covers Calibration mode only; Department mode is session-only.
- **New Epic 11 — Department Overview Import.** User stories: import unified CSV, view read-only department-level grid, filter by SEM, see expanded distribution summary. Acceptance criteria align with the rules in §2 above.

The amendments live in the epics doc, not here. This charter just notes that they're owed.

## Out of scope (deferred, not forgotten)

- Multi-user / shared state / real-time collaboration. The CSV roundtrip *is* the collaboration model.
- Authentication, SSO, any user identity beyond "this browser."
- Server-side persistence of any kind.
- HR-system integration (Workday, SAP SuccessFactors, etc.).
- LLM features (auto-classification suggestions from review text, summarization).
- Mobile app. The prototype's responsive CSS is enough; no native app is planned.
- Department-mode editing or re-export.
- Historical multi-cycle tracking beyond the current "last cycle" trend flag.

## Risks

- **`localStorage` data loss.** A SEM clears their browser between Calibration session 1 (placement) and session 2 (review with the room) — work is gone. Mitigation: the existing CSV export is the SEM's recovery path; the refactor preserves and documents it. A "save backup" CSV-export prompt at major milestones is a possible v2 nicety, not v1.
- **CSV format drift between export and import.** If the unified CSV's columns drift from the per-SEM export, import breaks silently. Mitigation: a single shared schema definition in code, used by both export and import. Version the schema and reject mismatched files.
- **Visual regression during refactor.** Porting CSS from a single-file prototype into modules is the easy place to lose a font weight, a transition, an over-budget red state. Mitigation: keep the prototype HTML file in the repo as `reference/prototype.html` for visual parity checks during development.
- **Schema migration surface.** The prototype already migrates `ninebox-v2` → `ninebox-v3`. The refactor must preserve that migration path so existing users don't lose their roster. Test it explicitly.
- **Scope creep into "while we're at it."** The refactor is two outcomes: maintainability + CSV import. Anything else (mobile-first redesign, new band model, multi-cycle history) is out of scope. Future work, separate decision.

## Definition of done

The refactor is done when all of the following are true:

1. The new codebase is feature-equivalent to the prototype on every behavior in `nine-box-product-epics.md` Epics 1–10.
2. All invariants in §"What does NOT change" hold — verified manually by side-by-side comparison with the reference prototype.
3. Department mode (Epic 11) imports a valid unified CSV, renders the read-only grid + per-SEM filter + expanded distribution summary, and rejects malformed CSVs with a clear error.
4. Existing `localStorage` data from the prototype migrates cleanly into the refactored app — a SEM who used the prototype does not lose their roster.
5. Vitest tests cover band math, budget calculation, trend flags, CSV serialize/parse, and the import schema validation. Tests pass on `npm test`.
6. `npm run build` produces a `dist/` that runs by opening `index.html` directly (no server required), AND from a static host.
7. The reference prototype is preserved at `reference/prototype.html` in the repo.

## Open questions

Non-blocking. Resolve during implementation or amend the charter when answered.

1. **Routing.** Mode toggle in the same URL, or distinct routes (`/`, `/department`)? Distinct routes are cleaner if there's any chance of bookmarking; otherwise a toggle is simpler. Recommendation: toggle for v1, routes if needed later.
2. **Department CSV column name for the SEM identifier.** "SEM", "Manager", "Team Lead", "Calibrator"? The unification step needs this to match what the import expects. Pick one; document it; both ends use the same constant.
3. **Repo location and hosting.** Where does the source live (personal GitHub, LEGO internal Git)? Where does the built artifact get served (internal SharePoint, GitHub Pages, opened from disk)? Affects how SEMs reach it but not what gets built.
4. **License / sharing posture.** Internal-only LEGO tool, or potentially open-sourceable? Different licensing posture; not a v1 blocker.
