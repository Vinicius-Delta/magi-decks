## Why

The current Entry Ritual code already keeps today's revealed focus after the user leaves with `later`, but `CONTEXT.md` still describes that path as a fresh recompute on the next visit. That mismatch makes the ritual behavior easier to misread, and the active ritual focus still gives the user no visible sense of when today's commitment resets.

## What Changes

- Add visible countdown copy on the active Entry Ritual focus surface after the ritual card has been revealed for the day.
- Keep that countdown tied to the existing local-day Daily Focus Lock instead of introducing a rolling timer.
- Align supporting product context text with the current code behavior where `later` exits to the Deck Catalog but keeps the same revealed focus for the rest of the local day.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `entry-ritual`: Show the remaining time for today's ritual focus and clarify what happens when the local day resets.

## Impact

- Product context: `CONTEXT.md`
- Entry Ritual spec delta: `openspec/changes/add-entry-ritual-daily-lock-countdown/specs/entry-ritual/spec.md`
- Likely implementation touchpoints: `GapAssessment/src/screens/ImprovementCollectionScreen.tsx`, `GapAssessment/src/screens/entryRitualData.ts`, `GapAssessment/src/i18n/translations.ts`, and Entry Ritual tests
- No new dependency or persisted storage field is required if the countdown is derived from current local time and the existing day-boundary rules
