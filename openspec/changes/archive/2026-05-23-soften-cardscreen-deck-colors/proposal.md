## Why

`CardScreen` currently keeps a mostly neutral paper treatment even when the user enters a deck from a more characterful `HomeScreen` card. That makes the transition feel flatter than it needs to, and it misses a chance to preserve deck identity while staying within the app's quieter diagnostic visual language.

## What Changes

- Add a softer deck-aware color treatment to `CardScreen` so each deck carries a faint visual echo of its `HomeScreen` palette.
- Keep the active swipe card readable and paper-led by applying deck identity through restrained surface, border, or stacked-layer tinting rather than full saturated fills.
- Preserve existing interaction behavior, semantic response button colors, progress behavior, and storage/navigation flow.

## Capabilities

### New Capabilities

### Modified Capabilities

- `deck-assessment`: `CardScreen` deck presentation will reflect the selected deck's visual identity with softer deck-specific color cues that remain calmer than `HomeScreen`.

## Impact

- Affected code: `GapAssessment/src/screens/CardScreen.tsx`
- Possible shared theme touchpoints: `GapAssessment/src/theme/tokens.ts`
- Affected verification: `GapAssessment` screen tests that cover card rendering or deck-specific presentation
