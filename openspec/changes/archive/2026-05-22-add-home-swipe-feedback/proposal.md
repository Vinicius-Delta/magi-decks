## Why

The home deck swipe now works, but it still feels quiet while the user is dragging. Without a live cue, it is hard to tell whether the gesture is being recognized or how close the card is to activation.

## What Changes

- Add live visual feedback to home deck cards while they are being dragged.
- Show a lightweight label or accent that tracks drag progress toward the right-swipe threshold.
- Increase the card's visual energy as the swipe approaches activation, such as stronger accent, glow, border, or shadow treatment.
- Keep the existing right-swipe activation rules, tap activation, and completed-deck behavior unchanged.
- Preserve the current one-directional interaction model. This change is only about feedback, not new actions.

## Capabilities

### New Capabilities

- `home-swipe-feedback`: home deck cards provide visible drag-progress feedback during swipe interactions

### Modified Capabilities

- `deck-assessment`: home deck cards gain live visual feedback during drag without changing activation outcomes

## Impact

- Affected code: `GapAssessment/src/screens/HomeScreen.tsx`, `GapAssessment/src/screens/homeScreenMotion.ts`
- Affected tests: home screen motion tests and home screen flow tests
- Dependencies/systems: existing `react-native-gesture-handler` and `react-native-reanimated` usage only; no new dependencies
