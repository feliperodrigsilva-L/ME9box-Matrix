# ADR-0004 — CSV column shape lives once, shared between exporter and importer

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place 2026-06-05 to 2026-06-10.

## Context

The CSV is the cross-SEM contract (ADR-0001). Two ends of the contract live inside the same codebase: the per-SEM exporter (Epic 9) writes a CSV with eight columns; the unified-CSV importer and re-exporter (Epic 11) read and write a CSV with the same eight columns plus a leading `SEM` column.

If the exporter's column order or names drift from the importer's expectations, files round-trip lose data. Worse, files exported by an older build might silently fail to import correctly into a newer one.

## Chosen approach

Both ends live in **`src/domain/csv.ts`** and share a single source of truth for column names:

```ts
export const PER_SEM_COLUMNS = [
  'Name', 'Role', 'Last Cycle', 'Potential', 'Performance',
  'Cost', 'Classification', 'Change vs Last',
] as const

export const SEM_COLUMN = 'SEM'

export const UNIFIED_COLUMNS = [SEM_COLUMN, ...PER_SEM_COLUMNS] as const
```

Both `serializePerSemCsv` and `serializeUnifiedCsv` use these constants for header rows. The importer (`parseUnifiedCsv`) validates against them. A row formatter (`formatMemberRow`) is shared between both serializers so the per-row content is byte-identical for the eight common columns.

Adding or renaming a column is a single edit in this module. The type system catches drift between the constants and the per-row formatter at compile time.

## Design

- `PER_SEM_COLUMNS` and `UNIFIED_COLUMNS` are `as const` tuples — TypeScript narrows their types so consumers can't accidentally pass arbitrary strings.
- Header validation in `parseUnifiedCsv` checks for every required column by name; any missing column rejects the import wholesale with a specific error naming the missing column.
- Round-trip property test (`csv.test.ts`): take a per-SEM CSV, manually prepend the `SEM` column, parse it back, edit a placement, re-serialize as unified, parse again. The final state must equal the manually-edited intermediate state.
- The `as const` tuples and the explicit module placement make the column contract trivially greppable. Anyone touching CSV behavior lands in this file.

## Alternatives considered

**Independent exporter and importer.** Common in many codebases — two separate modules, two separate column lists. **Rejected** because the cost of drift (silently wrong files, lost calibration data, late-bound parser errors) is high and the savings from independence are nil.

**A schema validation library (Zod, Yup, etc.).** Could express the column contract as a Zod schema and derive types from it. **Rejected** for v0 because the schema is a flat list of nine string column names — Zod adds dependency weight without a real correctness benefit at this scale. Reconsider when validation needs grow (e.g., custom column types, conditional schemas).

**JSON Schema in a separate file, with code generated from it.** Maximum portability if the contract were shared across codebases. **Rejected** because both ends are in the same codebase; portability is theoretical.

**Versioned CSV with a header version row.** A `# v1` row at the top of every CSV, parsed and validated against an expected version. **Rejected** for v0 — there's only one version, and adding a version row means Excel/Sheets users see it as data and have to skip it during the manual merge. Reconsider when the contract genuinely changes.

## Consequences

**Positive:**

- Per-SEM exports and unified imports/exports cannot drift within a single deployment.
- Round-trip is a single property test; the test asserts the contract.
- A future reader looking for "where is the CSV column list" has one place to look.

**Negative / trade-offs:**

- Cross-version drift (different SEMs running different builds) is unmitigated. If someone exports with build N and the dept lead imports with build N+1 after a column change, behavior is undefined. Mitigation: ship a single canonical version of the tool; revisit if multiple versions are in flight at once.
- The shared `formatMemberRow` couples the row format. If the per-SEM and unified CSVs ever need to diverge on a per-row column, this coupling needs to break.

## Decisions

- All CSV column names live as `as const` tuples in `src/domain/csv.ts`.
- Both serializers and the parser import from those tuples; they do not duplicate the names.
- Adding a column is a deliberate code change in this one module, then propagating through `formatMemberRow`, the parser's validation, and the test fixtures.
