## Why

The home cards already support tap-to-open, but their current drag behavior is only decorative and does not help the user start or resume a deck. Adding a real right-swipe interaction makes the card surface feel more direct while preserving the existing tap flow and completed-deck review behavior.

## What Changes

- Upgrade homescreen deck cards from a tiny bounded drag effect to a thresholded right-swipe interaction.
- Keep tap on each home card working exactly as it does today.
- Treat a successful right-swipe as the same primary action as tapping the card:
  - untouched decks start the diagnostic
  - in-progress decks resume at the next unanswered card
  - completed decks still open the saved review summary
- Reuse the gesture pattern already established on the card screen so swipe behavior feels consistent across the assessment flow.
- Add tests covering swipe success, tap fallback, and completed-deck review behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `deck-assessment`: home deck cards gain a right-swipe activation path that mirrors the existing primary action outcome without changing completed-deck semantics

## Impact

- Affected code: `GapAssessment/src/screens/HomeScreen.tsx`, `GapAssessment/src/screens/homeScreenMotion.ts`
- Affected tests: homescreen and critical-path screen tests
- Dependencies/systems: existing `react-native-gesture-handler` and `react-native-reanimated` usage only; no new dependencies
