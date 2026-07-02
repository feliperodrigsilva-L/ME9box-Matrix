# 9-Box Talent Matrix — Product Epics

## Product summary

A single-screen tool that helps a manager calibrate their team into a 9-box talent grid. Each person is scored on two axes, potential and performance, and lands in one of five classification bands. The feature that sets it apart from a plain grid is a points budget: the manager gets a fixed allowance, every placement spends from it, and you can't rate everyone highly without paying for it somewhere else. That constraint is the product. It forces an honest distribution instead of letting the whole team drift above the midline.

The notes below are written so a team could rebuild the product without seeing the original. Where a rule matters, it's stated exactly.

## The classification model (shared by several epics)

Two axes, each scored 1 to 3.

- **Potential** is readiness for the next role. 1 = not yet ready, 2 = developing, 3 = ready now. This is the vertical axis, low at the bottom.
- **Performance** is contribution in the current role. 1 = below expectations, 2 = meets, 3 = exceeds. This is the horizontal axis, low on the left.

The two scores are summed, and the total decides the band:

| Total | Band | Description |
|-------|------|-------------|
| 6 | Extraordinary | Consistently exceeds expectations |
| 5 | Great | Fully meets and occasionally exceeds expectations |
| 4 | On Target Performance | Fully meets expectations |
| 3 | Partially Meets Expectations | Development required to fully meet expectations |
| 2 | Below Expectations | Does not meet expectations. Needs significant improvement. |

A sixth status, **n/a (Not eligible)**, exists outside the grid for people who shouldn't be rated this cycle.

Note that the corners 1:3 and 3:1 both sum to 4 and therefore classify as On Target, the same as 2:2. That is intentional and follows directly from the sum rule.

---

## Epic 1 — Team roster (the bench)

**Goal.** Before any calibration happens, the manager assembles the full list of people to be rated. The roster is the master list and stays visible throughout.

**User stories**
- As a manager, I can add a person with a name and a role so they appear on the bench.
- As a manager, I can see everyone I've added in one list, with each person's current status.
- As a manager, I can edit a person's name, role, and other attributes after adding them.
- As a manager, I can remove a person entirely.
- As a manager, I can clear the whole roster to start over.

**Acceptance criteria**
- Name is required to add a person; role is optional.
- A newly added person starts in the Unplaced state with no scores.
- The roster shows a running headcount.
- Each roster entry shows a status badge: Unplaced, the person's current classification, or n/a.
- Clearing the roster asks for confirmation first.

---

## Epic 2 — Classification model and the 9-box grid

**Goal.** Define the rating model and render the grid that makes it visible. This epic owns the scoring logic that the rest of the product depends on.

**User stories**
- As a manager, I can see a 3-by-3 grid with potential running up the left side and performance running along the bottom.
- As a manager, I can read each cell's band name and its point cost without leaving the screen.
- As a manager, I can see a rating-scale legend that explains what each band means.

**Acceptance criteria**
- Both axes are scored 1 to 3. Potential is the vertical axis (1 at bottom, 3 at top). Performance is the horizontal axis (1 at left, 3 at right). The top-right cell is Extraordinary; the bottom-left is Below Expectations.
- A cell's band is determined by the sum of its coordinates, per the model table above.
- Each cell displays its band label and its cost in points (cost equals the coordinate sum).
- The legend lists all five bands plus n/a, each with its label, its description, and its color.
- Band colors are consistent everywhere they appear (grid cells, roster badges, legend, summary).

---

## Epic 3 — Placement and recalibration

**Goal.** Let the manager move people into and around the grid. The cell a person lands in defines their scores, so placement and scoring are the same action.

**User stories**
- As a manager, I can drag a person from the bench into a grid cell to place them.
- As a manager, I can drag a placed person from one cell to another to change their rating.
- As a manager, I can drag a person back to the bench to remove them from the grid.
- As a manager on a touch device, I can place or rescore someone without dragging, using a form.

**Acceptance criteria**
- Dropping a person into a cell sets their potential and performance from that cell's coordinates and assigns the matching band.
- Moving a person between cells updates their classification, their cost, and the budget immediately.
- Dragging a person to the bench returns them to Unplaced and refunds their points.
- An edit dialog provides 1-to-3 selectors for both axes as a non-drag way to place or rescore. Setting both values places the person; the dialog also offers send-to-bench and delete.
- The dialog shows a plain-language hint for each score (for example, "Ready now" for potential 3).

---

## Epic 4 — Points budget and cap

**Goal.** Constrain the ratings so the manager has to make trade-offs. This is the core of the product.

**User stories**
- As a manager, I can see my total budget, how much I've spent, and how much remains.
- As a manager, I can see what each cell costs before I place someone there.
- As a manager, I'm warned clearly when I've spent more than my budget allows.

**Acceptance criteria**
- Total budget = 4 points × the number of eligible people (everyone except those marked n/a).
- A placement costs the sum of the person's two scores, so 2 points for Below Expectations up to 6 for Extraordinary.
- Spent = the total cost of all placed people. Remaining = budget − spent.
- People marked n/a add nothing to the budget and cost nothing.
- A progress bar shows spend against budget. When the manager is over budget, the bar turns red and states the size of the overage.
- Going over budget is allowed, not blocked. The product flags it and expects the manager to rebalance. There is no hard wall that rejects a placement.

**Design rationale (worth preserving).** At 4 points per head, the average affordable placement is exactly On Target (a 2:2 costs 4). Rating anyone above On Target requires offsetting them with someone below it. If the points-per-employee value changes, this balance point shifts, so it should be a single configurable constant.

---

## Epic 5 — Cycle-over-cycle comparison

**Goal.** Show whether each person has moved since the last review cycle.

**User stories**
- As a manager, I can record what each person was classified as last cycle.
- As a manager, once I place someone, I can see at a glance whether they improved, declined, or stayed flat.

**Acceptance criteria**
- Last-cycle options are the five bands, n/a, or "none recorded."
- The bands rank in order: Below < Partially Meets < On Target < Great < Extraordinary.
- Once a person is placed, compare their new band's rank to last cycle's: higher shows "Improved" (up arrow, positive color), lower shows "Declined" (down arrow, negative color), equal shows "No change."
- No flag is shown when there is no prior rating, or when either the current or prior value is n/a, so a new joiner never reads as a false improvement.
- The flag appears on the roster entry, on the person's card in the grid, and as a column in the export.

---

## Epic 6 — Eligibility (n/a)

**Goal.** Set aside people who shouldn't be part of the exercise, such as recent hires, without deleting them.

**User stories**
- As a manager, I can mark a person as not eligible (n/a).
- As a manager, I can reverse that and return them to the bench.

**Acceptance criteria**
- Marking someone n/a clears any placement they had.
- n/a people are excluded from the grid, the budget, and the band distribution counts. They are counted separately as n/a.
- Dragging an n/a person into a cell clears their n/a status and places them normally.
- n/a people remain visible on the roster with a distinct badge so they aren't forgotten.

---

## Epic 7 — Distribution summary

**Goal.** Give the manager an at-a-glance read on the shape of the team.

**User stories**
- As a manager, I can see how many people fall into each band, plus how many are n/a.

**Acceptance criteria**
- Six counters: the five bands and n/a.
- Counts update live as people are placed, moved, or set to n/a.
- Only placed people count toward band totals; unplaced people are not counted in any band.

---

## Epic 8 — Persistence

**Goal.** The manager never loses work between sessions.

**User stories**
- As a manager, I can close the tool and return later to find my roster and placements exactly as I left them.

**Acceptance criteria**
- All state (roster, scores, placements, last-cycle ratings, eligibility) saves automatically on every change.
- Reopening the tool restores the full state.
- Saving and loading are wrapped so a storage failure doesn't crash the session.
- Implementation note: a versioned storage key with graceful migration from older schema versions, so changing the data shape doesn't strand existing data.

---

## Epic 9 — Export and reporting

**Goal.** Get the calibration out of the tool and into a talent review or spreadsheet.

**User stories**
- As a manager, I can export the full calibration as a CSV.

**Acceptance criteria**
- Columns: Name, Role, Last Cycle, Potential, Performance, Cost, Classification, Change vs Last.
- Placed people show their scores, cost, band, and trend.
- Unplaced people show "Unplaced" as the classification with blank scores.
- n/a people show "n/a (not eligible)" with blank scores.
- Values are quoted so commas in names or roles don't break the file.

---

## Epic 10 — Visual design and layout

**Goal.** A clean, legible interface that holds up on a laptop and a phone.

**User stories**
- As a manager, I can use the tool comfortably on a narrow screen.
- As a manager, I can tell bands apart instantly by color.

**Acceptance criteria**
- A defined palette and type scale, applied consistently.
- The bench and the grid sit side by side on wide screens and stack into one column on narrow ones.
- Editing happens in a modal dialog that scrolls if it's taller than the viewport.
- Color coding for bands is identical across grid, badges, legend, and summary.

---

## Suggested build order

1. Epics 1 and 2 first: roster plus the grid and scoring model give you something on screen and lock in the core logic.
2. Epic 3 next: placement is what makes it interactive.
3. Epic 4: the budget is the differentiator and should come before the nice-to-haves.
4. Epics 5 through 7: comparison, eligibility, and the summary build on a working grid.
5. Epics 8 and 9: persistence and export once the model is stable.
6. Epic 10 runs alongside everything rather than at the end.

## Glossary

- **Potential** — readiness for the next role, scored 1 to 3.
- **Performance** — contribution in the current role, scored 1 to 3.
- **Band / classification** — one of the five outcome categories, set by the sum of the two scores.
- **Cost** — the points a placement consumes, equal to the score sum.
- **Budget** — total points available, equal to 4 per eligible person.
- **n/a** — a person set aside as not eligible for rating this cycle.
- **Bench** — the roster of everyone added, placed or not.
