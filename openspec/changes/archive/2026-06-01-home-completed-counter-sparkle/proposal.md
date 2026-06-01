## Why

Completed decks on `HomeScreen` already shift into a calmer finished-state card treatment, but the `12/12` counter still reads like plain progress text. Adding a small sparkle beside the completed counter makes the finished state feel more intentional without changing deck flow, copy, or navigation.

## What Changes

- Add a decorative sparkle treatment to the completed `answered/total` counter pill on `HomeScreen`.
- Render the sparkle on both hero deck cards and overflow deck cards when a deck is completed.
- Keep incomplete counters unchanged.
- Keep the sparkle subtle and ambient rather than celebratory, and preserve reduced-motion support by showing a static sparkle when reduced motion is enabled.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `deck-assessment`: HomeScreen completed deck counters gain a decorative sparkle state with reduced-motion-safe behavior.

## Impact

- Affects `GapAssessment/src/screens/HomeScreen.tsx`.
- Requires a spec delta for `openspec/specs/deck-assessment/spec.md`.
- Requires HomeScreen test updates for completed hero cards, completed overflow cards, and reduced-motion behavior.
- Reuses existing UI dependencies already present in the app, including `react-native-reanimated` and `react-native-svg`.
