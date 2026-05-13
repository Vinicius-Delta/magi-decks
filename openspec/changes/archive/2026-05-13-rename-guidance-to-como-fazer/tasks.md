## 1. Card Screen

- [x] 1.1 Remove the `EVIDENCIAS`/`passos` block from `GapAssessment/src/screens/CardScreen.tsx` while keeping `currentCard.dica` visible.
- [x] 1.2 Remove or simplify any `CardScreen` styles that become unused because the deferred guidance block no longer renders.
- [x] 1.3 Verify unanswered cards still show deck title, `NN/TT` progress, card position label, affirmation, supporting dica, segmented progress, swipe labels, and both answer actions.

## 2. Review Screen

- [x] 2.1 Update `GapAssessment/src/screens/ReviewScreen.tsx` so expanded flagged items label their action steps section as `Como fazer`.
- [x] 2.2 Ensure expanded flagged items still expose the full `dica` and every `passos` item, with passos available only in the review flow.

## 3. Verification

- [x] 3.1 Update targeted tests or snapshots that assert old `EVIDENCIAS`, `DICA COMPLETA`, or `PASSOS` labels.
- [x] 3.2 Run the relevant automated checks for the GapAssessment app and confirm the card-to-review flow still works.
