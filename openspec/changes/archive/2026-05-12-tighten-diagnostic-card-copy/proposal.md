## Why

The implemented assessment card is readable, but it still feels closer to coaching content than a fast diagnostic check. Tightening the card copy now makes Baltazar better aligned with its purpose: helping evaluators and candidates judge evidence gaps quickly without changing the existing deck interaction.

## What Changes

- Update the shared card section labels from `DICA` and `PASSOS` to `O QUE OBSERVAR` and `EVIDÊNCIAS`.
- Rename the shared answer actions from `Preciso melhorar` / `Já fiz` to `Precisa melhorar` / `Está claro`.
- Shorten the current portfolio process card prompt so it asks whether the case shows process rather than only outcome.
- Replace the current portfolio process supporting paragraph with a shorter evaluation-oriented explanation.
- Replace the current portfolio process step list with three evidence cues that help the user diagnose whether the criterion is visibly covered.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `deck-assessment`: Card presentation becomes more diagnostic through updated section labels, answer labels, and lighter evidence-oriented guidance copy.

## Impact

- `GapAssessment/src/screens/CardScreen.tsx` - shared labels and button copy on assessment cards
- `GapAssessment/src/data/decks/portfolio.ts` - rewritten content for the portfolio process card
- `GapAssessment/src/screens/__tests__/criticalPath.test.tsx` - updated expectations for the new public labels
