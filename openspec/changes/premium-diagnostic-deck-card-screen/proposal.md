## Why

The current card screen preserves the diagnostic flow, but the active card still feels taller and looser than the content requires, which dilutes focus and makes the decision surface feel less intentional. This change refines the screen so one card, two balanced responses, and clear progress read like a premium diagnostic deck without altering any existing copy.

## What Changes

- Reduce the visible height of the active assessment card so it no longer carries a large empty lower area.
- Rebalance the card interior spacing so the label, affirmation, and supporting paragraph feel deliberate, readable, and vertically centered within a fixed non-scrolling card.
- Tighten the relationship between the deck card and the detached response buttons by moving the buttons closer and keeping the actions equally credible in the flow.
- Soften the stacked-card metaphor by limiting it to two subtle background cards with lighter outlines and shadows.
- Refine the header rhythm by preserving the back arrow, centered `Portfólio` title, progress number, and segmented progress bar while adding more breathing room between the header row and progress track.
- Keep the existing warm neutral palette and muted green action treatment, but reduce the saturation and dominance of the green confirmation button.
- Preserve all existing visible text exactly as written and avoid adding icons, helper copy, extra actions, or internal card scrolling.

## Capabilities

### New Capabilities

- None

### Modified Capabilities

- `deck-assessment`: Tighten the required card-screen layout, spacing, header rhythm, progress visibility, and response-button balance while preserving the current copy and diagnostic interaction model.
- `stacked-cards-pattern`: Refine the decorative deck-depth treatment to exactly two quieter background layers with thinner borders and softer shadows.

## Impact

- `GapAssessment/src/screens/CardScreen.tsx` - active card height, internal spacing, header-to-progress spacing, deck stack treatment, and button balance
- `GapAssessment/src/theme/tokens.ts` - optional color or spacing token adjustments only if needed to support the refined neutral and muted-green palette
- `GapAssessment/src/screens/__tests__/criticalPath.test.tsx` - updated assertions if layout-facing accessibility labels or visible structure checks need to reflect the refined card presentation
- `openspec/specs/deck-assessment/spec.md` - requirement delta for the premium fixed-card presentation and balanced decision buttons
- `openspec/specs/stacked-cards-pattern/spec.md` - requirement delta for the subtler two-layer stacked-card effect
