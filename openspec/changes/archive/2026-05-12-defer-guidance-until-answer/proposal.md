## Why

The current card flow exposes the detailed tip and step-by-step guidance before the user answers. That turns the assessment into coached self-grading, dilutes the signal of what the user already knows or has done, and adds unnecessary reading before the binary decision.

## What Changes

- Restructure the card flow so the user answers the affirmation before seeing the full guidance.
- Limit the pre-answer card view to the deck context, progress, and the current affirmation.
- Reveal the detailed dica and passos only after the response is recorded or later in the review flow.
- Preserve the existing swipe/button input model and local persistence behavior.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `deck-assessment`: Card presentation rules change from answer-with-guidance-visible to answer-first with deferred guidance.
- `review-summary`: Flagged items remain the place where deferred guidance is fully available after deck completion.

## Impact

- `GapAssessment/src/screens/CardScreen.tsx` - card content structure, response flow, and post-answer reveal timing
- `GapAssessment/src/screens/ReviewScreen.tsx` - ensure deferred guidance remains fully available after completion
- `GapAssessment/src/types/index.ts` and deck content usage - no content rewrite required, but rendering order and consumption change
