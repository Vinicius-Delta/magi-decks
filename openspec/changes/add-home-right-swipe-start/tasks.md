## 1. Home Swipe Interaction

- [ ] 1.1 Update `GapAssessment/src/screens/homeScreenMotion.ts` with drag limits and threshold values that support a real right-swipe activation instead of only decorative movement.
- [ ] 1.2 Refactor the homescreen pan gesture in `GapAssessment/src/screens/HomeScreen.tsx` to follow the thresholded horizontal swipe pattern already used on `CardScreen`.
- [ ] 1.3 Trigger the existing `handleDeckPress(deckId, index)` path when a right-swipe crosses the activation threshold, while short drags spring back without navigation.
- [ ] 1.4 Preserve tap activation and ensure a drag release does not also fire the card press path.

## 2. Behavior Verification

- [ ] 2.1 Update homescreen motion tests to reflect the new swipe envelope and threshold-oriented helper behavior.
- [ ] 2.2 Add or update screen-flow tests to verify tap still opens decks, right-swipe opens untouched and in-progress decks, and completed decks still open `Review`.
- [ ] 2.3 Run the relevant `GapAssessment` tests and confirm there are no regressions in homescreen deck entry behavior.
