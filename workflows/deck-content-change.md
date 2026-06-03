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
   - Modify the relevant file under `content/decks/` (`curriculo.json`, `portfolio.json`, `linkedin.json`).
   - Preserve `id` fields for existing cards when users may have saved progress.
   - Required card fields per generator: `id`, `affirmacao`, `tituloAcao`, `dica`, `passos`.
   - Done when JSON validates mentally against `scripts/generate-decks.cjs` rules.

2. **Regenerate TypeScript catalogs**
   - From `GapAssessment/`: `npm run generate:decks`.
   - Done when `generated.ts` and `generatedEn.ts` update without script errors.

3. **Verify runtime catalog**
   - `getDecks('pt-BR')` and `getDecks('en')` order via `DECK_CATALOG_ORDER` in `data/decks/index.ts`.
   - Done when deck count and card IDs match expectations.

4. **Test**
   - Run `npm run test -- src/data/decks/__tests__/deckParity.test.ts` (or full test suite if parity test path differs).
   - If card IDs changed, note that existing AsyncStorage answers may orphan — document in PR/spec if intentional.
   - Run `npm run test:critical` if flow copy affects critical path assertions.

5. **Design alignment (if UI labels reference deck titles)**
   - Deck chrome still comes from `theme/deckThemes.ts` by `deckId` — update themes only if identity colors change, not for copy edits.

## Checklist

- [ ] JSON edited under `content/decks/`
- [ ] `npm run generate:decks` run
- [ ] Generated files committed with JSON
- [ ] Card IDs stable or migration noted
- [ ] Parity / deck tests pass
- [ ] Both locales updated when copy is locale-specific

## Common Mistakes

- Hand-patching `generated.ts` (lost on next generate).
- Renaming `card.id` without a storage migration plan.
- Editing only pt-BR JSON while English catalog drifts.
- Changing deck `id` (`curriculo`, `portfolio`, `linkedin`) without updating `deckThemes` and storage keys.
