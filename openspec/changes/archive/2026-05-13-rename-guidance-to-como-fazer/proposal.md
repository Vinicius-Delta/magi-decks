## Why

The assessment card currently exposes an `EVIDENCIAS` steps section while the user is still deciding, which competes with the core affirmation and supporting dica. The review screen is already the canonical place for actionable follow-up steps, so that section should live there with clearer action-oriented copy.

## What Changes

- Keep the supporting `dica` visible on the unanswered `CardScreen` card.
- Remove the `EVIDENCIAS`/evidence steps section from the unanswered `CardScreen` card.
- Keep flagged-item action steps available in the review flow after completion.
- Rename the review guidance section label to `Como fazer`.
- Preserve the existing answer flow, review filtering, saved responses, and deck completion behavior.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `deck-assessment`: Card screen content keeps `dica` but no longer includes the evidence/passos list.
- `review-summary`: Expanded review items expose the deferred guidance under the `Como fazer` label.

## Impact

- `GapAssessment/src/screens/CardScreen.tsx` removes the on-card evidence/passos block and any styles that become unused from that removal while preserving `currentCard.dica`.
- `GapAssessment/src/screens/ReviewScreen.tsx` updates the expanded guidance label and, if needed, consolidates the full dica/passos presentation under `Como fazer`.
- Existing tests or snapshots that assert visible card/review copy will need updates.
- No data model, persistence, navigation route, or dependency changes are required.
