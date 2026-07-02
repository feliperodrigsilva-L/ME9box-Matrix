# 6. Functional Requirements

**Convention.** Each FR has a stable global ID `FR-N`. FR IDs are the authoritative cross-reference, *not* section numbers. Section numbers may be reordered; FR IDs are stable. Acceptance is implicit in the wording — if a behavior is not described, it is not in scope.

The product layer is everything in §6 plus the templates and prompts; the React layer renders state, the domain layer (`src/domain/`) carries the rules.

## 6.1 Roster (Epic 1)

- **FR-1.** A SEM can add a person to the roster via a form (name, role, optional last-cycle classification). Name is required; role is optional. Pressing Enter in either text input submits the form (mirrors the prototype).
- **FR-2.** A newly added person starts in the Unplaced state with no scores assigned.
- **FR-3.** The roster panel shows every person in the calibration session — placed, unplaced, and n/a — with a badge per row indicating their current state (band + cost if placed; "Unplaced"; or "n/a"). The roster header shows a running headcount.
- **FR-4.** A SEM can edit any person's name, role, and last-cycle classification by clicking their row, which opens the edit modal.
- **FR-5.** A SEM can remove any person from the roster via the edit modal's Delete button. Removal is immediate (no confirmation prompt at the row level; the action is contained in the modal).
- **FR-6.** A SEM can clear the entire roster via the Clear all toolbar button. Clearing requires confirmation (browser `confirm()` dialog).
