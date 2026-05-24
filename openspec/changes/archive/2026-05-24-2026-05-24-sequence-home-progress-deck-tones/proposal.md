## Why

The Home screen header progress rail currently reflects per-deck touched state, which can light segments out of order when users start a later deck first. This conflicts with the intended left-to-right journey cue and makes the overall flow feel inconsistent.

## What Changes

- Update HomeScreen header progress rail semantics to fill strictly in order from left to right.
- Preserve deck identity in the rail by mapping each segment position to its corresponding deck color.
- Use two tones of each corresponding deck color to represent status:
- stronger tone for completed segments,
- softer tone for the current in-progress segment.
- Keep idle segments neutral.

## Capabilities

### New Capabilities
- `home-progress-sequenced-deck-tones`: Home header progress rail that fills in sequence and uses per-position deck color tones for completed and in-progress states.

### Modified Capabilities
- None.

## Impact

- Affected code: `GapAssessment/src/screens/HomeScreen.tsx` header progress segment state/style mapping.
- APIs: none.
- Dependencies: none required.
- Systems: Home screen progress visualization only.
