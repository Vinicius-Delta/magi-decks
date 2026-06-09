# Proposal: Rename Entry Ritual to Focus Lens

## Intent

Make `Focus Lens` the canonical English name for the current `Entry Ritual` surface and `Foco` the canonical `pt-BR` name. Apply the rename as one coordinated product-domain change across OpenSpec, product docs, user-facing copy, technical identifiers, and preview routes.

This proposal also corrects documentation drift: the codebase is already the source of truth for unlock behavior, so docs and specs should match the current implementation requirement of one completed deck plus at least one flagged card.

## Scope

In scope:

- Canonical domain terminology in `CONTEXT.md`, `ARCHITECTURE.md`, `MEMORY.md`, `AGENTS.md`, README, and other current product/design docs
- OpenSpec updates for the current `entry-ritual` capability and all other specs that still reference it
- User-facing copy changes from `Entry Ritual` / `Act` / `Agir` / `Ritual de entrada` to `Focus Lens` / `Foco`
- Technical rename planning for route names, preview paths, module names, storage wrappers, notification identifiers, and tests
- Documentation alignment for the current unlock threshold of `1`

Out of scope:

- Any behavioral redesign of focus selection, reminders, daily locks, completion, or no-focus handling
- Changes to deck content, generated deck semantics, or Card ID behavior
- New product capabilities beyond the rename and terminology alignment

## Approach

Treat this as one domain migration, not a piecemeal copy edit.

Implementation should:

1. Rename the product surface consistently in docs and copy
2. Rename technical identifiers end to end where the old name is part of the active product vocabulary
3. Preserve user data and reminder continuity through compatibility reads for previously persisted `entry ritual` state and previously scheduled reminder payloads
4. Update OpenSpec and context docs so the documented unlock behavior matches the current implementation

## Non-goals

- Do not change current unlock logic from the implementation's existing threshold
- Do not introduce a new recommendation algorithm
- Do not add backend sync, a global store, or new runtime dependencies
