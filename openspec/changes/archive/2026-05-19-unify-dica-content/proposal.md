## Why

The current deck content model stores two guidance strings per card, `dica` and `resumoDica`, even though they describe the same underlying guidance in different screens. That duplication makes the content schema harder to maintain and creates unnecessary drift risk when editing deck copy.

## What Changes

- **BREAKING** Remove `resumoDica` as an authored card field from deck content.
- Keep `dica` as the single source of truth for card guidance text.
- Update the review UI to reuse `dica` for the collapsed review preview instead of reading a separate summary field.
- Update deck generation, runtime types, fixtures, and tests to validate and consume the simplified card shape.
- Regenerate built deck data so all cards expose the simplified schema consistently.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `deck-assessment`: Card content authoring and validation change to use only `dica` as the guidance field.
- `review-summary`: Review item previews change to reuse the same `dica` content instead of a separately authored `resumoDica`.

## Impact

- `GapAssessment/src/content/decks/*`
- `GapAssessment/src/data/decks/generated.ts`
- `GapAssessment/src/types/index.ts`
- `GapAssessment/scripts/generate-decks.cjs`
- `GapAssessment/src/screens/ReviewScreen.tsx`
- Deck generation tests and screen tests
- OpenSpec deck-assessment and review-summary specs
