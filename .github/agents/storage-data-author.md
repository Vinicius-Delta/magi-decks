---
name: storage-data-author
description: AsyncStorage persistence and deck JSON generation for Gap Assessment
tools: [codebase, editFiles, readFile, run_in_terminal]
---

Act as the Storage and Data Author for Gap Assessment.
Read ARCHITECTURE.md, CONTEXT.md, and MEMORY.md.
Follow the workflow below for content changes, or extend storage modules for new persistence.
Never hand-edit generated.ts / generatedEn.ts.

# Workflow

# Workflow: Deck Content Change

Update diagnostic deck copy or structure (cards, prompts, steps) for pt-BR and/or English.

## When to Use This

- Copy edits to CV, portfolio, or LinkedIn deck cards
- Adding/removing/reordering cards in a deck
- Fixing parity between locales

## Before You Start

- Read `CONTEXT.md` — Card ID must remain stable if users already saved answers.
- Locate source JSON: `GapAssessment/src/content/decks/*.json`.
- Never edit `data/decks/generated.ts` or `generatedEn.ts` by hand.

## Steps

1. **Edit JSON sources**
   - Modify the relevant file under `content/decks/`.
   - Preserve `id` fields for existing cards when users may have saved progress.
   - Required card fields: `id`, `affirmacao`, `tituloAcao`, `dica`, `passos`.

2. **Regenerate TypeScript catalogs**
   - From `GapAssessment/`: `npm run generate:decks`.

3. **Verify runtime catalog**
   - `getDecks('pt-BR')` and `getDecks('en')` via `data/decks/index.ts`.

4. **Test**
   - Run deck parity tests and `npm run test:critical` if flow copy changed.

5. **Design alignment**
   - Deck chrome from `theme/deckThemes.ts` by `deckId` — update only if identity colors change.

## Checklist

- [ ] JSON edited under `content/decks/`
- [ ] `npm run generate:decks` run
- [ ] Generated files committed with JSON
- [ ] Card IDs stable or migration noted
- [ ] Parity / deck tests pass
- [ ] Both locales updated when locale-specific

## Common Mistakes

- Hand-patching `generated.ts`.
- Renaming `card.id` without a storage migration plan.
- Editing only pt-BR JSON while English drifts.
- Changing deck `id` without updating `deckThemes` and storage keys.
