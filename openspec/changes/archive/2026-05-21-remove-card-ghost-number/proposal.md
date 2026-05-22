## Why

The current card screen shows a large ghosted card number inside the active card. That treatment is now reading as visual noise rather than helpful orientation, so the card should feel cleaner and more focused without changing the deck flow or answer behavior.

## What Changes

- Remove the large ghosted card number from unanswered cards on the card screen.
- Keep the existing header progress indicator and card order behavior intact.
- Preserve the current affirmation, supporting dica, answer actions, and navigation flow.
- Update the card-screen requirement so it no longer mandates the in-card ghost number.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `deck-assessment`: remove the requirement for the large ghosted card number inside the unanswered card, while keeping the rest of the card presentation and response flow unchanged.

## Impact

- `GapAssessment/src/screens/CardScreen.tsx` will lose the in-card number render and its dedicated style.
- `GapAssessment/src/screens/__tests__/criticalPath.test.tsx` will need updates where it currently asserts the visible card number.
- `openspec/specs/deck-assessment/spec.md` will need a requirement update to remove the ghost-number language.
- No storage, routing, or response semantics should change.
