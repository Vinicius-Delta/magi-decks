## Why

The review screen currently shows a large ghosted item number inside each review card. That number no longer adds enough value to justify the extra visual weight, especially on a screen that already uses item labels and priority metadata to orient the user.

## What Changes

- Remove the large ghosted item number from review cards.
- Keep the current review card order, expand/collapse behavior, and priority metadata unchanged.
- Preserve the existing `ITEM 01` / `COMECE POR AQUI` cue on the first flagged card.
- Keep review content, guidance, and navigation behavior the same.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `review-summary`: remove the requirement for the in-card ghosted item number while preserving the stacked review layout and existing metadata cues.

## Impact

- `GapAssessment/src/screens/ReviewScreen.tsx` will lose the ghost number render and its dedicated style.
- `openspec/specs/review-summary/spec.md` will need a requirement update to remove the in-card number language.
- No storage, review ordering, or expansion logic should change.
