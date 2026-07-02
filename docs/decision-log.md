---
project: 9box-matrix
created: 2026-06-05
owner: Felipe
---

# Decision Log

Canonical memory for the brief. Decisions, changes, overrides, and assumptions land here as they happen.

## 2026-06-05 — Run started

- **Intent:** Create.
- **Project name:** 9box-matrix (working title).
- **Workspace path:** `_bmad-output/planning-artifacts/briefs/brief-9box-matrix-2026-06-05/`. Note: this lives under the existing `epic-to-adr/` Claude Code session root for convenience; the project itself is unrelated to epic-to-adr.

## 2026-06-05 — Pivot: this is not a product brief, it is a refactor charter

User clarified the goal is to refactor an existing single-file HTML prototype into a maintainable FE codebase and add CSV-import for department-level overview. The strategic thinking is already settled across three companion documents:

- `nine-box-preread.md` — manager-facing strategic narrative
- `nine-box-product-epics.md` — engineering spec, 10 epics with ACs
- `nine-box-matrix (1).html` — working single-file prototype

A product brief would be 80% retroactive synthesis of those docs. Skipping `bmad-product-brief` ceremony entirely; writing a refactor charter directly.

Key decisions captured in `refactor-charter.md`:

- **No backend.** Single-user, browser-local. `localStorage` persists per-SEM data. CSV export/import is the cross-SEM collaboration model — by design, not a workaround. Avoids HR-data-on-server compliance burden.
- **Stack:** Vite + React + TypeScript. Plain CSS / CSS Modules with the existing palette. Vitest. No state library, no design system.
- **CSV import is in scope** as a new capability — Department mode (read-only) view of unified CSV. Out of scope: editing in Department mode, re-export, drill-down.
- **Invariants locked:** 5-band model, 4-points-per-head budget math, over-budget-allowed-not-blocked, n/a clears placement, trend-flag suppression on no prior rating, CSV-as-handoff, no backend, visual design (Fraunces/Hanken Grotesk + warm/serif palette).
- **Reference prototype preserved at `reference/prototype.html`** in the refactored repo for visual parity checks.
- **Schema migration path preserved:** existing `ninebox-v2` → `ninebox-v3` migration in the prototype must continue to work for users moving from prototype to refactored app.
- **Two epics doc amendments owed:** Epic 8 (Persistence) note about Department-mode being session-only; new Epic 11 (Department Overview Import).

## 2026-06-05 — Epics doc amendments delivered

Wrote `nine-box-product-epics.amended.md` next to the charter. Two changes:

- **Epic 8** gains one acceptance criterion `[AMENDED 2026-06-05]` clarifying that persistence covers Calibration mode only and Department mode (Epic 11) is intentionally session-only.
- **New Epic 11 — Department overview import** added between Epic 10 and Suggested build order. Covers mode switch, CSV format with the `SEM` column added at unification, validation/error UX (reject wholesale on malformed input), department view with per-SEM filter and expanded distribution summary, and read-only enforcement (no editing, no re-export, no drag-and-drop). Includes Out-of-scope-for-v1 list and Design rationale.

Glossary gained four new entries `[AMENDED 2026-06-05]`: Calibration mode, Department mode, Unified CSV, SEM.

Suggested build order extended to put Epic 11 last on top of a stable Calibration codebase.

The original epics doc at `~/Downloads/nine-box-product-epics.md` is unchanged; the amended copy in this workspace is the canonical version for the refactor going forward. Pasting back into the user's master copy is the user's call.

## 2026-06-05 — Unification spreadsheet spec drafted

Wrote `unification-spreadsheet-spec.md` next to the charter and amended epics. One-page operator guide for whoever does the manual merge of per-SEM exports → unified CSV. Locks the v1 contract: 9 columns starting with `SEM`, exact band labels, validated wholesale by importer (no skip-bad-rows mode). Captures common mistakes that break import (renaming columns, translating values, editing classifications, smart quotes) and ends with a 6-item pre-import checklist.

Workspace now contains four artifacts:
- `refactor-charter.md` — engineering charter
- `nine-box-product-epics.amended.md` — canonical epics with Epic 11 + Epic 8 amendment
- `unification-spreadsheet-spec.md` — operator guide for the manual merge
- `.decision-log.md` — this audit trail

## 2026-06-05 — Visual decision: selective LEGO Connect state-color adoption

User shared two LEGO Connect / Enterprise design-system color reference screenshots (semantic tokens — `support-negative`/`positive`/`warning`/`primary`/`neutral`, plus surface and overlay families).

Three options surfaced: (a) full adopt — replace warm palette wholesale; (b) selective — state colors only, keep bespoke band palette + Fraunces + warm paper; (c) reference-only — sample colors without importing tokens.

User chose **(b) selective** and **hardcoded RGB** for now (not yet sure how to access the live `@lego/connect-theme-*` package).

Applied in `src/styles/global.css`:
- New top block defines `--ds-color-support-negative-*`, `--ds-color-support-positive-*`, `--ds-color-support-warning-*` with verbatim RGB values from the screenshots, marked clearly for replacement when the npm package becomes available.
- New `--state-*` aliases (negative / negative-bg / positive / positive-bg / warning / warning-bg) consume the design-system tokens. Components reference the aliases, not the raw tokens, so future package swap is one-place.
- Wired: budget-bar fill colors (positive default, warning at-zero, negative over), remaining-points text color, over-budget message text, trend-up `chg-up` / `t-up` (positive), trend-down `chg-down` / `t-down` (negative), `.ghost.danger` button (Clear all, Delete).
- Preserved unchanged: warm paper background, Fraunces + Hanken Grotesk typography, all five band colors and `na`, layout, shadow, every component-shape rule.

Charter `What does NOT change` → `Visual design` bullet gained an explicit "Amendment 2026-06-05 — selective state-color adoption" sub-paragraph documenting the carve-out and the rationale (state semantics belong on the org-wide palette; product semantics stay bespoke).

## 2026-06-05 — Cell-name layer + LEGO Typewell font (inspiration only)

User shared 4 more LEGO Connect calibration reference screenshots (band visuals as LEGO bricks, sans-serif typography, white background, revised band palette, 9 named cell archetypes, side-by-side reference table) and the LEGO Typewell Condensed Bold OTF at `/Library/Fonts/Managed/LEGOTypewellCondensed-Bold_1334208216.otf`.

Five questions raised. User answered:
1. **(c) Inspiration only** — don't redesign wholesale.
2. **Use the cell names from the slides except "Rising Star"** for 3:3 (no replacement provided yet).
3. **LEGO Typewell font added.**

Three implications surfaced and decided:
- "Rising Star" (3:3) → using **"Top Talent"** as a working placeholder, flagged with a `TODO(felipe)` in `src/domain/cellNames.ts`. Replace when canonical name is chosen.
- LEGO Typewell font: copy succeeded into `public/fonts/LEGOTypewellCondensed-Bold.otf`. License check for shared hosting (Phase 2+) raised as a charter open question.
- Typewell scope: applied **only** to the new cell-name layer. Fraunces + Hanken Grotesk preserved everywhere else. Brick metaphor, white background, sans-serif everywhere, and full palette swap from the screenshots are NOT adopted (per "inspiration only").

Files changed:
- New: `src/domain/cellNames.ts` — 8 verbatim names + 1 placeholder; total `cellNameFor(r, p)` function.
- New: `src/domain/cellNames.test.ts` — every cell exercised; placeholder explicitly tested with comment to update in lockstep.
- New: `public/fonts/LEGOTypewellCondensed-Bold.otf` — copied from the system Managed Fonts directory.
- `src/styles/global.css` — `@font-face` declaration for LEGO Typewell, scoped to `font-family: 'LEGO Typewell Condensed'`. New `.cell-name` rule, applied beneath the existing `.cell-band`. Original opening docblock fixed (truncated during edit).
- `src/components/Grid.tsx` — imports `cellNameFor`, renders the cell name under the band label inside `cell-head`. Hover title now shows `${band} — ${cellName}`.

Charter amendment: new "Amendment 2026-06-05 — cell-name layer + LEGO Typewell (inspiration only)" sub-paragraph under the visual-design invariant, naming the placeholder and the open licensing question.

## 2026-06-05 — Full Typewell adoption (supersedes Fraunces + Hanken Grotesk)

User shared the full LEGO Typewell family (16 OTFs across regular and condensed cuts, weights Light through Black, plus italics) and asked: "replace all font."

Decision: full adoption (option c). Both Fraunces and Hanken Grotesk are removed from the stack. LEGO Typewell becomes the entire typography. This explicitly supersedes the charter's earlier Fraunces-as-invariant clause.

Subset chosen — five regular-cut weights plus the existing condensed bold:
- Regular (400)
- Italic (400 italic)
- Medium (500)
- Bold (700)
- BoldItalic (700 italic)
- Condensed Bold (700) — kept from prior amendment for the cell-name layer

Not registered: Light, Black, BlackItalic, MediumItalic, LightItalic, and the Light/Regular/Medium condensed variants. Reasoning: 16 fonts is too many to ship; nothing in the current UI uses Light or Black weights or italic-condensed combinations. Add later if a surface needs them.

Files changed:
- New: `public/fonts/LEGOTypewell-Regular.otf`, `-Italic.otf`, `-Medium.otf`, `-Bold.otf`, `-BoldItalic.otf` — copied from system Managed Fonts.
- `src/styles/global.css` — six `@font-face` declarations consolidated into one block at the top of the file. Every existing `font-family: 'Fraunces', serif` and `font-family: 'Hanken Grotesk', sans-serif` swapped to `'LEGO Typewell', sans-serif`. Cell-name fallback chain updated from `'LEGO Typewell Condensed', 'Hanken Grotesk', sans-serif` to `'LEGO Typewell Condensed', 'LEGO Typewell', sans-serif`. Stale comments referencing Fraunces updated.
- `index.html` — Google Fonts `<link>` tags removed. Fonts are now fully self-hosted; no CDN dependency.

Charter `Visual design` invariant gained "Amendment 2026-06-05 — full Typewell adoption (supersedes the Fraunces + Hanken Grotesk invariant)" naming the explicit retirement of the prior typography commitment and re-anchoring the product positioning ("thoughtful HR tool *that looks like LEGO*").

Font license open question (raised at the prior amendment) escalates: it now applies to six font files instead of one. Same answer needed before any Phase 2+ shared hosting.

## 2026-06-05 — Light-touch palette swap + brick-stud accent

User pushback: matrix palette and brick visuals from the screenshots had not been incorporated despite earlier "inspiration only" allowance. User clarified "palette swap and bricks, light touch — visually more pleasing on an interface."

Read of "light touch": adopt the LEGO Connect band palette but keep the warm paper background as counterweight; show the brick metaphor as a subtle accent (stud bump on cells and swatches) rather than as the dominant cell shape. Cell stays a rounded rectangle.

Palette change applied in `src/styles/global.css`:

| Band | Old | New | Token |
|---|---|---|---|
| Extraordinary | deep green | bright blue | support-primary-muted |
| Great | fresh green | dark green | support-positive-default |
| On Target | mustard | light green | support-positive-muted |
| Partially Meets | terracotta | amber | support-warning-default |
| Below | brick-red | strong red | support-negative-default |
| n/a | stone | stone | unchanged |

Background variants tinted from the band color (e.g. pale blue for Extraordinary cell bg, pale green for Great, etc.). `--meet-text` darkened to keep "On Target" labels readable on the light-green tint.

**Semantic conflict resolved:** the band Below now uses the same `support-negative-default` red as the over-budget state would. To keep them distinguishable, `--state-negative` was re-aliased to `support-negative-muted` (`rgb(255, 85, 79)` — coral). The strong red goes to bands; the muted red goes to error states (over-budget bar, over-budget message, danger ghost buttons, trend-down chips). Two different "bad" with different intensities.

Brick-stud accent applied via pseudo-element:
- `.cell::before` — 30 × 12 px rounded bump on top edge, picks up band color via `currentColor`. Cell `margin-top: 10px` to leave room. Hover lifts opacity slightly.
- `.swatch::before` — 8 × 5 px miniature stud on legend swatches; legend visually rhymes with grid.
- `.cell` and `.sw-*` rules now set `color` (not just `background`) so `currentColor` on the stud picks up the band tone.
- `.chip` resets `color: var(--ink)` to prevent chips inside cells from picking up the band color on their text.

No JS changes. No new components. No structural changes — every change is in `global.css`.

Charter `Visual design` invariant gained "Amendment 2026-06-05 — light-touch palette swap + brick-stud accent (supersedes the bespoke band palette invariant)" naming the explicit retirement of the prior palette and the brick-as-accent posture.

## 2026-06-05 — Epic 11 implemented; "mode toggle" framing rejected

User asked to add the import button. Pre-build conversation surfaced a real architectural question: the amended epics doc described a Calibration/Department "mode toggle" with two distinct UI configurations.

User reframed: *"We don't need to change status between calibration and department mode. Is the same view. But one is input data and the other is imported data. Is just a different session."*

This is a cleaner read than the doc anticipated. Implementation followed the reframing:

- New `src/domain/session.ts`. Discriminated union of `CalibrationSession` and `DepartmentSession`. Department session carries `readOnly: true`, the SEM list, and a `filterSem`. Member shape from calibration is extended with `sem` and `importedUnplaced` fields for the department case.
- New `src/domain/session.test.ts` covering the synthesis, the SEM-filter visibility helper, and the per-SEM breakdown computation.
- Components threaded with `readOnly` prop:
  - `Bench` — Add form hidden, drag-back disabled, click-to-edit disabled, label changes to "Imported people."
  - `Grid` — drag-over / drop / click handlers null when readOnly. "drop here" hint hidden.
  - `Chip` — non-draggable, non-clickable.
- New components:
  - `Banner` — info / error tones; used for "Imported session — read-only" indicator and CSV import-error rejection.
  - `SemFilter` — single-select dropdown of SEMs in insertion order, with "All SEMs (N)" default.
  - `DeptBreakdown` — table of per-SEM band counts shown only during department sessions.
- `Toolbar` rewritten — Import always available; Export hidden during department session; Clear all replaced by "Back to calibration" during department session.
- `App` orchestrates: calibration state in reducer + localStorage, department state in `useState`, session is `department ?? calibration`. `visibleMembers()` applies SEM filter. localStorage save effect skipped when department is non-null (Epic 8 amendment: department is session-only).
- Validation: rejected wholesale per Epic 11 AC; error message names the exact failing column / row from the parser. Error banner is dismissable; calibration view stays intact during the rejected import attempt.

Epic 11 in `nine-box-product-epics.amended.md` gained an implementation-note amendment at the top of the epic naming the rejection of "mode toggle" framing in favor of "same view, different session source."

No charter amendment needed — the charter said "no backend, single-user, CSV is the handoff," all of which still hold.

## 2026-06-05 — Department session is editable; re-export added

User pushback on the read-only build: *"We need to be able to change people around even after import mode. Because when we have the full view of the department is that we will change people around."*

Correct read. The pre-read memo describes the dept-wide calibration as a *rebalance*, not a snapshot view. Read-only was an over-correction.

Q1/Q2/Q3 answered:
- **Q1 — persistence**: (b) Re-export the unified CSV with rebalanced placements. The unified CSV stays the source of truth; the in-app rebalance is captured by exporting.
- **Q2 — budget**: (a) Department-wide budget. `4 × eligible-headcount-of-the-whole-import`. Cross-team tradeoffs are the point.
- **Q3 — n/a toggle**: yes. Drag/place/move/n-a are allowed. Add/remove/edit-metadata stay blocked.

Implementation:
- `Session.readOnly: boolean` replaced with `Session.perms: SessionPermissions { canPlace, canSetNa, canEditMetadata, canAddRemove }`. Calibration = all four true; department = first two true.
- New `serializeUnifiedCsv()` in `domain/csv.ts` re-emits the unified shape with the SEM column. Shares `formatMemberRow()` helper with the per-SEM exporter so both ends produce the same eight content columns. Round-trip test added.
- `App.tsx` gains a `mutateDept()` helper that updates department state in-place via `setDepartment`. Calibration's reducer doesn't understand DepartmentMember (which carries `sem` and `importedUnplaced`), so the dept session has its own update path. `onPlace`, `onUnplace`, `onSetNa` branch on `department != null` to choose path.
- Bench, Grid, Cell, Chip, EditModal: `readOnly` prop removed; `canPlace` / `canEditMetadata` / `canAddRemove` props added per component's needs.
- EditModal: name/role/lastBand inputs disabled in dept session (instead of hidden — visible-but-locked tells the user "this is the imported value"). Delete button hidden. Modal subtitle changes to *"Imported member — scores and eligibility editable; identity locked to the unified CSV."*
- Toolbar: new **Export unified CSV** button replaces **Export CSV** during dept session. Filename `9box-department-{YYYY-MM-DD}-unified.csv`. Same shape the parser accepts — round-trip safe.
- Banner copy rewritten for dept session: emphasizes "you can rebalance" rather than "read-only."
- Footer copy rewritten for dept session: *"Department-session changes are not saved automatically. Export the unified CSV to keep them."*
- Back-to-calibration now confirms first if there's a department session (`window.confirm`) — guards against losing rebalancing work.

Epic 11 in `nine-box-product-epics.amended.md` gained Implementation note 2 capturing this reversal: the read-only AC is superseded by granular permissions; the dept lead actively rebalances and saves via Export unified CSV.

No charter amendment needed — every charter invariant still holds. The unified CSV is still the handoff (now bidirectional). No backend. No persistence of dept data. Single-user-at-a-time.

## 2026-06-10 — Persistence removed; bench becomes full roster

User asked for two changes mid-build:
1. Remove persistence (Epic 8). Calibration data becomes session-only.
2. Keep placed people on the bench so trend-vs-last-cycle is scannable in one column.

Q&A captured before execution:
- **Persistence**: option (a) hard remove. Persistence module stays on disk but unimported; orphaned localStorage keys are non-destructively left in users' browsers (recoverable if persistence is ever reintroduced).
- **Placed person in both views**: yes, bench and grid simultaneously.
- **Bench badge for placed people**: keeps the existing `band · cost` badge plus the trend flag.
- **Header label**: changed from "The bench" to "Roster" — "bench" no longer captures the panel's job.

Implementation:
- `App.tsx` strips `useEffect` hydration, `useEffect` save effect, `loadRoster`/`saveRoster`/`clearRoster` imports, and the `hydrated` flag. Adds a comment explaining why `src/persistence/storage.ts` stays on disk.
- `App.tsx` removes the bench filter `(m) => m.na || m.r == null || m.p == null`. Bench now receives `visible` directly.
- `App.tsx` updates the bench `title` (Roster / Imported people) and `hint` copy to reflect the new "everyone shows up here" model.
- `App.tsx` updates the footer copy: calibration session footer now warns work is not saved; previous "Data is saved automatically" wording is retired.
- `onClearAll` no longer calls `clearRoster()`; the reducer's `clear` action is the only side-effect.

The Bench component itself needed no changes — its existing render path (`isPlaced` → band+cost badge; otherwise → Unplaced badge; n/a → n/a badge; trend flag if applicable) already supported "show everyone." The change is purely in what App passes as `members`.

**Drag-to-bench-drop-zone semantics retained**: dragging a placed person's row from the bench to the bench drop zone unplaces them (clears scores). That's a real ambiguity since the row is *already* in the bench — but it's the existing semantics and lets the user drag-back-to-bench from either source (grid cell or bench row). No bug, intentional retention.

Charter `Visual design` invariant gained "Amendment 2026-06-10 — persistence removed; bench becomes full roster (supersedes Epic 8 persistence + the bench-as-unplaced presentation)" with full rationale and trade-off note (SEM closing the tab mid-calibration loses work; mitigation is the footer warning + Export CSV gesture).

Epic doc amendment owed but not yet applied: Epic 1 (Roster) and Epic 8 (Persistence) need notes reflecting the new posture. Recording here; will batch with the retroactive PRD work.

## 2026-06-17 — Planning artifacts moved out of epic-to-adr workspace

The 9box-matrix planning artifacts originally lived under `~/Dev/epic-to-adr/_bmad-output/planning-artifacts/` (per the run-started note at the top of this log) because that was the active Claude Code session root when the brief workflow began. With both projects now mature, the planning artifacts moved to a dedicated docs root at `~/Dev/9box-matrix-docs/`, mirroring the BMad layout (`_bmad-output/planning-artifacts/briefs/...`) so the project is self-contained and the `epic-to-adr/` workspace stops carrying unrelated 9box content.

Moved (not copied):
- `brief-9box-matrix-2026-06-05/` folder containing all four artifacts (charter, amended epics, unification spec, decision log).

Removed:
- The empty `_bmad-output/planning-artifacts/prds/prd-9box-matrix-2026-06-10/` placeholder folder under `epic-to-adr/` (PRD was never written there; recreated empty under the new docs root).

Added at the new docs root:
- `~/Dev/9box-matrix-docs/README.md` explaining the layout, why these docs live outside the code repo, and what's still owed.

The Run-started entry at the top of this log retains its original wording ("lives under the existing `epic-to-adr/` Claude Code session root for convenience") because the decision log is canonical memory of what was decided when. This new entry is the audit record of the move; the original entry stays accurate to the moment it was written.

The `9box-matrix/` code repo is unaffected — these planning artifacts have always been outside the runnable codebase.
