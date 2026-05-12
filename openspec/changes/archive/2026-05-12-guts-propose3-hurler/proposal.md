## Why

The completed-deck action on the home screen can present a label that implies "view previous result" while actually triggering the retake flow. That mismatch creates avoidable risk around a destructive action and weakens trust in a product that is supposed to feel precise and diagnostic.

## What Changes

- Replace ambiguous completed-deck actions with explicit labels that match the actual outcome.
- Add a direct non-destructive path from a completed deck back into its review summary.
- Keep retake as a separate, confirmation-gated action that archives the prior result and resets deck progress.
- Stop using archived-result presence to rename the retake action when the underlying behavior has not changed.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `deck-assessment`: Completed decks need explicit review and retake actions with truthful labels and outcomes.

## Impact

- `GapAssessment/src/screens/HomeScreen.tsx` - completed deck actions, labels, and navigation
- `GapAssessment/src/navigation/RootNavigator.tsx` and route handling - returning to review for completed decks
- `GapAssessment/src/storage/deckStorage.ts` - ensure retake/archive behavior remains aligned with the updated UI contract
