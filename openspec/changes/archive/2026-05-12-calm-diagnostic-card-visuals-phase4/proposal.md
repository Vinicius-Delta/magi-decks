## Why

The assessment card already has the right paper-and-ink palette, but some spacing and action emphasis still make it feel more forceful than necessary. A small Phase 4 refinement can keep the current visual language while making the card calmer, easier to scan, and clearer about which response is the positive state.

## What Changes

- Keep the existing beige and muted-green system, but soften the card presentation instead of introducing a broader visual refresh.
- Reduce the affirmation title size when it would otherwise wrap beyond three lines, so long prompts stay readable without dominating the card.
- Increase the spacing between the card eyebrow label and the affirmation to improve hierarchy.
- Make the evidence list denser so the supporting cues read as a compact checklist rather than a second content block.
- Lighten the inactive action border and keep the negative action on a neutral surface with dark text.
- Reserve the green filled treatment for the positive `Está claro` state only.
- Use only subtle pressed feedback for the answer buttons, with reduced-motion behavior limited to instant updates or simple fades.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `deck-assessment`: The card screen presentation and answer-button states become calmer and more semantically differentiated without changing the underlying response flow.

## Impact

- `GapAssessment/src/screens/CardScreen.tsx` - affirmation sizing, section spacing, evidence list density, and answer button state styling
- `GapAssessment/src/theme/tokens.ts` - optional reuse of lighter inactive-border or button-state values if they belong in shared tokens
- Visual QA for reduced-motion and pressed-state behavior on the card response controls
