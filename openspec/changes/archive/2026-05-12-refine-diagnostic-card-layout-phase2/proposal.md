## Why

The current assessment card still behaves like a small document viewer: it uses an internal scroll area, several divider lines, and a progress bar without explicit text. These details add friction to a flow that should feel fast, focused, and decision-oriented, so Phase 2 refines the card layout to keep the content readable above the action buttons and make progress unambiguous.

## What Changes

- Remove internal scrolling from the assessment card and tighten the content structure so each card fits above the detached response buttons.
- Reduce visual separators inside the card by removing the divider below the title and relying more on spacing, while keeping the outer card border, stacked-card depth, and at most one subtle divider before the evidence section.
- Add explicit progress text in the card header alongside the existing segmented progress bar, using a compact format such as `03/10`.
- Update the card copy structure for this phase to favor a shorter assessment prompt plus a compact evidence list instead of multiple boxed sections.

## Capabilities

### New Capabilities

- None

### Modified Capabilities

- `deck-assessment`: Refine the card presentation contract so progress text is explicit in the header, the card body fits without internal scrolling, and section separation relies on tighter copy and simpler visual structure.

## Impact

- `GapAssessment/src/data/decks/portfolio.ts` - compact card copy updates needed to support the fixed non-scroll layout for the targeted Portfolio content
- `GapAssessment/src/screens/CardScreen.tsx` - header progress text, card content structure, section separators, and removal of the internal card scroll region
- `GapAssessment/src/screens/__tests__/criticalPath.test.tsx` - updated assertions for visible progress text and revised card copy/layout expectations
- `openspec/specs/deck-assessment/spec.md` - requirement delta for the revised card presentation behavior
