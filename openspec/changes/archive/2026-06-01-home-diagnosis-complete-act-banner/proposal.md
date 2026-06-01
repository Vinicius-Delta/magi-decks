## Why

When a user finishes every diagnostic deck, the Home screen stops short of telling them what to do next. That leaves the transition from diagnosis to follow-up work too implicit, even though the product already has an `Act` destination for that next step.

## What Changes

- Add a completed-diagnosis helper box at the top of the Home deck list when every diagnostic deck is completed.
- Reuse the existing post-onboarding helper visual treatment so the new helper feels native to the current Home screen language.
- Make the helper tappable and route the user directly from Home to the `Act` destination (`EntryRitual`).
- Show action-oriented copy only when the completed diagnosis still has at least one flagged-for-improvement item available to work on.
- Show a calmer completed-state message when all decks are complete but no actionable follow-up items remain.

## Capabilities

### New Capabilities
- `home-diagnosis-complete-act-banner`: Home completion guidance that appears after all diagnostic decks are finished and can deep-link the user into `Act`.

### Modified Capabilities
- None.

## Impact

- Affected code:
  - `GapAssessment/src/screens/HomeScreen.tsx`
  - `GapAssessment/src/screens/__tests__/HomeScreen.test.tsx`
  - `GapAssessment/src/screens/__tests__/globalNavigation.test.tsx`
  - `GapAssessment/src/i18n/translations.ts`
- Related systems:
  - Home deck-progress summarization
  - Entry Ritual / Act navigation from Home
  - Improvement-item availability derived from saved diagnostic answers
