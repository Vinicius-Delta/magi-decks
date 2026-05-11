## Why

The current main interaction card looks flat on the screen, lacking visual depth. Establishing a stacked visual pattern simulates depth, creating a more polished and intuitive spaced-repetition interface typical of physical flashcard decks without altering the existing swipe interaction logic.

## What Changes

- Wrap the primary interaction card dynamically in a stacked container.
- Introduce static, decorative dummy view cards (`decorativeCardFront`, `decorativeCardBack`) behind the current interactable card using Z-index stacking.
- Add stacking offset transforms (scale and translation top) to give the illusion of depth.

## Capabilities

### New Capabilities
- `stacked-cards-pattern`: UI implementation for rendering a pseudo-3D stack of non-interactable cards behind the primary flashcard view.

### Modified Capabilities
- none

## Impact

- `GapAssessment/src/screens/CardScreen.tsx` — Restructures the main card rendering component tree around the `GestureDetector` layer.
- `StyleSheet` adjustments adding `zIndex`, absolute positioning, and scaling.
