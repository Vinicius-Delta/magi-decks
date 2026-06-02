## Why

The progress rail now communicates confirmed deck progress accurately, but it still lives at the bottom of Home, far from the user’s next action. Moving that rail to `Agir` makes the same signal visible where the user chooses a focus, without adding a second competing progress surface.

## What Changes

- Move the confirmed per-deck progress rail off the HomeScreen footer and into `EntryRitual`.
- Create a Home-like top header row on `EntryRitual` and center the rail in the same vertical slot Home uses for its title.
- Keep one segment per deck, the existing deck order, and the existing deck color families.
- Fill each segment proportionally from that deck's own confirmed `ja-fiz/total` progress.
- Keep empty segments visually idle and fully completed segments visually confirmed.
- Remove the old Home footer rail so the progress signal appears in only one place.
- Preserve existing deck actions, card layout, copy, navigation, and progress storage behavior outside the rail move.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `deck-assessment`: Change the deck progress rail from a Home footer element to an Entry Ritual top-header element while preserving confirmed per-deck progress semantics.

## Impact

- Affected code: `GapAssessment/src/screens/HomeScreen.tsx`, `GapAssessment/src/screens/ImprovementCollectionScreen.tsx`
- Affected behavior: Entry Ritual header layout, Home footer cleanup, confirmed progress rail rendering, and related screen tests
- No API, storage, or dependency changes
