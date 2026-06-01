## Why

The current screen headers are implemented per-screen, which creates visual inconsistency and extra maintenance cost as the app evolves. A unified top-bar shell adapts the desired inspired layout to the existing design system while preserving current navigation behaviors and diagnostic flow semantics.

## What Changes

- Introduce a shared top-bar shell pattern with three zones: left circular slot, centered screen title, and right circular slot.
- Apply the top-bar shell to `HomeScreen`, `ImprovementCollectionScreen` (Entry Ritual), `CardScreen`, and `ReviewScreen`.
- Keep existing behavior semantics:
  - Home left slot is a non-interactive placeholder.
  - Card and Review left slots keep current back actions.
  - Entry Ritual left slot returns to Deck Catalog.
  - Right slot opens the existing utility menu actions (tutorial and language) consistently.
- Keep existing Global Navigation behavior unchanged (still floating, top-level only, still hidden on Card/Review).
- Preserve existing locale behavior, reduced-motion behavior, and existing task flow outcomes.

## Capabilities

### New Capabilities
- `app-top-bar-shell`: Shared cross-screen top-bar contract for circular left/right slots plus centered screen title, including placeholder behavior and accessibility expectations.

### Modified Capabilities
- `deck-assessment`: Home and Card header requirements change to use the shared top-bar shell while preserving deck entry, card response, and progress behavior.
- `entry-ritual`: Entry Ritual surface header requirements change to use the shared top-bar shell with Deck Catalog return behavior on the left slot.
- `review-summary`: Review header requirements change to use the shared top-bar shell while preserving checklist, retake, and return behaviors.
- `global-navigation`: Top-level Global Navigation requirement is clarified to coexist with the top-bar shell without changing destination semantics or visibility rules.

## Impact

- Affects screen header composition and related interactions in:
  - `GapAssessment/src/screens/HomeScreen.tsx`
  - `GapAssessment/src/screens/ImprovementCollectionScreen.tsx`
  - `GapAssessment/src/screens/CardScreen.tsx`
  - `GapAssessment/src/screens/ReviewScreen.tsx`
  - `GapAssessment/src/components/` (new shared top-bar component + shared utility-menu handling)
- Requires spec deltas for `deck-assessment`, `entry-ritual`, `review-summary`, `global-navigation`, plus a new `app-top-bar-shell` spec.
- Requires test updates for screen-level navigation behavior, accessibility labels/states, and Global Navigation visibility regression.
