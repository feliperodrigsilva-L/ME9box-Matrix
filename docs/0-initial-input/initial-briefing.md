# Initial Briefing

The kickoff prompt that triggered the BMad Discovery for this project.

---

## Context

Felipe had spent an earlier Claude session producing a 9-box talent matrix prototype as a single-file HTML/CSS/JS artifact. He came into this session and ran `bmad-product-brief`, intending to create a product brief for it. Discovery surfaced that he had a working prototype, a strategic memo, and a 10-epic engineering spec already produced — so a "product brief" was not the right artifact. He was asked: *"why do you want a brief?"* with three options: retroactive documentation, pitch input, or hand-off documentation.

His answer is the actual kickoff for the work that followed.

## The kickoff prompt

> *"I want to refactor this in a more modern front-end / back-end approach and then maintain it."*

That sentence is the brief, in compressed form. It contains:

- **A what** — refactor an existing artifact, not build from scratch.
- **A how** — modern frontend / backend separation.
- **A constraint** — maintain it (which becomes load-bearing later: "no backend" gets argued out from this single word, and "maintainable" drives every architecture decision in the charter).

## What this triggered

Reading the prompt back, the BMad facilitator pushed back on three things that are not in the prompt itself but should have been:

1. **"Modern frontend/backend approach"** is two layers; the conversation dug into whether *both* were genuinely needed. The single-user, ephemeral, no-auth shape of the actual product made the backend half hard to justify. Felipe confirmed *single-user, no backend, CSV is the contract*, and that became a charter invariant.
2. **"Refactor"** prompted the move from `bmad-product-brief` (the wrong artifact) to a **refactor charter** (the right artifact). A brief synthesizing strategy already on disk would have been retroactive on day one.
3. **"Maintain it"** drove the architectural decisions that landed in the charter — typed modules, no React in the domain layer, prompts and templates as first-class artifacts, a clean LLM-provider seam (later inherited by 9box from the prior epic-to-adr architecture work), versioned localStorage migration, etc.

## Why this file matters for the demo

A traditional BMad demo shows the framework producing a brief from scratch. This project is honest about the fact that a brief was the *wrong starting artifact*, and the real demo is how Discovery caught that within two turns and pivoted. The kickoff prompt above is what triggered the pivot.

Reading order for the BMad audience:

1. This file — the kickoff prompt.
2. `nine-box-preread.md` — the strategic memo Felipe brought as source material.
3. `nine-box-product-epics.md` — the engineering spec he also brought.
4. `prototype.html` — the working artifact at the start.
5. Then `1-bmad-generated/` — what the BMad workflows produced from those four inputs.
6. `decision-log.md` at the docs root — the chronological record of every product decision after the kickoff, including the pivot from brief-to-charter and the dozen reframings that followed.

## Provenance note

This file captures a single message from the live conversation. The exact prompt text is reconstructed from session memory, not from a system log. The surrounding narrative is editorial — the kickoff was a sentence; everything else in this file is framing added retroactively to make the demo readable.
