# ADR-0006 — Full LEGO Typewell typography stack

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place 2026-06-05.

## Context

The prototype used Fraunces (serif headings) + Hanken Grotesk (sans-serif body), both via Google Fonts CDN. The charter explicitly locked these as visual invariants: "warm/serif typography (Fraunces)" was load-bearing for the "thoughtful HR tool, not corporate dashboard" feel.

The user shared the full LEGO Typewell font family (16 OTFs across regular and condensed cuts, weights Light through Black, plus italics) and asked: *"replace all font."*

Three options surfaced:

- (a) Just register them, change nothing visible right now.
- (b) Replace Hanken Grotesk with Typewell as the body font; keep Fraunces for headings.
- (c) Replace both Fraunces and Hanken Grotesk; full Typewell adoption.

## Chosen approach

**Option (c): full Typewell adoption.** Both Fraunces and Hanken Grotesk are removed.

Subset shipped (six font files, ~830 KB total):

- Regular (400)
- Italic (400 italic)
- Medium (500)
- Bold (700)
- BoldItalic (700 italic)
- Condensed Bold (700) — for the cell-archetype-name layer

Not shipped: Light, Black, BlackItalic, MediumItalic, LightItalic, the rest of the Condensed cuts. Reasoning: 16 OTFs is too many to ship; nothing in the current UI uses Light or Black weights or italic-condensed combinations. Add later if a surface needs them.

Fonts are self-hosted from `public/fonts/` via `@font-face` declarations in `src/styles/global.css`. The Google Fonts `<link>` tag is removed from `index.html`. **No CDN dependency.**

## Design

```css
@font-face {
  font-family: 'LEGO Typewell';
  src:
    local('LEGO Typewell Regular'),
    url('/fonts/LEGOTypewell-Regular.otf') format('opentype');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
/* ...five more @font-face blocks for the other weights/styles... */
```

The `local()` fallback picks up the system-installed font on LEGO-managed laptops (where Typewell is installed via MDM) — the URL load only fires on machines without the font system-wide.

## Alternatives considered

**Option (a) — register only, change nothing visible.** The conservative choice. **Rejected** because the user's intent ("replace all font") was unambiguous; doing nothing visible would have been ignoring the ask.

**Option (b) — body only, keep Fraunces for headings.** Keeps some of the prototype's serif character. **Rejected** because mixing Typewell sans with Fraunces serif in a tool that also has LEGO state colors and a brick-stud accent (later, see ADR-0007) reads as half-migrated. Either go full LEGO or stay full bespoke; the middle ground feels unfinished.

**Wait for a license decision before shipping the `.otf` files.** The license question is real. **Rejected** as a v0 blocker; mitigation is the `local()` fallback (which works without distributing the file) plus a clear charter note that hosting `dist/` on a shared surface needs license confirmation.

## Consequences

**Positive:**

- The tool reads as a LEGO Connect product end-to-end.
- Removing the Google Fonts CDN dependency simplifies offline use and removes a third-party request from every page load.
- The `local()` fallback makes the font loading invisible on LEGO-managed machines.

**Negative / trade-offs:**

- ~830 KB of font payload. Acceptable for a tool used in single sessions; would matter more for a high-traffic site.
- The font-license open question is now load-bearing. The charter's font-license section, the `public/fonts/README.md`, the PRD's P-1 prerequisite, and this ADR all flag it.
- Charter invariant retired. The original "Fraunces is locked" framing is explicitly superseded by Charter Amendment 2026-06-05.

## Decisions

- LEGO Typewell is the entire typography stack.
- Six font files self-hosted from `public/fonts/`.
- The `.otf` files are NOT committed to the code repository (`.gitignore` excludes them); local development requires copying them in from `/Library/Fonts/Managed/` on a LEGO Mac. See `public/fonts/README.md`.
- The font-license open question for hosted-deployment scenarios is the outstanding follow-up.

## Subsequent reversals — see decision log

- The original Fraunces-as-invariant clause in the charter is explicitly retired by this decision. The decision log entries from 2026-06-05 narrate this in real time across multiple turns.
