## Why

Home deck cards use fixed decorative tilt that does not reflect saved progress. After a user confirms cards, the cards still lean as if untouched, so the Deck Catalog does not communicate remaining diagnostic work. The tilt should behave as a progress cue complementary to the Focus Lens confirmed-progress rail.

## What Changes

- Drive each Home deck card's resting tilt from saved progress: unanswered cards plus `preciso-melhorar` responses count equally toward pending work.
- Reduce resting tilt as the user confirms cards with `ja-fiz`; when every card in a deck is `ja-fiz`, resting tilt becomes `0°`.
- Keep alternating tilt direction by deck catalog position: even-index decks (`curriculo`, `linkedin`, …) lean negative; odd-index decks (`portfolio`, …) lean positive.
- Apply the same resting-tilt rule to hero and overflow deck cards.
- Animate tilt updates when Home reloads progress after deck work, with spring in normal motion and snap under reduced motion.
- Remove static per-variant shell rotation that conflicts with progress-based resting tilt.
- Preserve existing portfolio gradient breathing motion and drag/swipe rotation behavior.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `deck-assessment`: Add normative Home deck resting-tilt behavior tied to saved card responses and deck catalog order.

## Impact

- Affected app area: `GapAssessment/src/screens/HomeScreen.tsx`, `GapAssessment/src/screens/homeScreenMotion.ts`, and related Home screen tests.
- Data source: existing `deckStates` loaded through `loadDeckStates`; no storage schema changes.
- Product constraints: no navigation, answer semantics, Review Summary, Focus Lens, or deck content changes.
- Motion constraints: respect `useReducedMotionPreference()` for tilt transitions; keep portfolio decorative gradient motion unchanged.
