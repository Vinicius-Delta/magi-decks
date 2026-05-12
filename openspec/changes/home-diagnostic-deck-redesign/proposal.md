## Why

The home screen currently mixes deck selection, review access, and destructive retake controls in one surface. The wireframe direction gives the app a calmer diagnostic-deck entry point while moving destructive reset behavior to the review context where the user can make a more deliberate choice.

## What Changes

- Redesign the home screen around stacked numbered diagnostic deck cards inspired by the supplied wireframe.
- Update home copy to "Decks de diagnóstico" and "Cada deck avalia uma parte da candidatura."
- Show each deck's real saved progress as `{answered}/{total} itens checados`.
- Use one primary home action per deck: `Começar`, `Continuar`, or `Ver resumo`.
- Remove home-screen retake controls from completed deck cards.
- Add a bottom secondary `Refazer avaliação` action to the review screen that keeps the existing confirmation-gated archive/reset behavior.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `deck-assessment`: Home deck selection, progress display, completed-deck review access, and removal of home retake controls.
- `review-summary`: Review becomes the place where a completed deck can be retaken after confirmation.

## Impact

- `GapAssessment/src/screens/HomeScreen.tsx` - home copy, deck card layout, progress labels, state labels, completed deck action surface
- `GapAssessment/src/screens/ReviewScreen.tsx` - retake action placement and archive/reset flow
- `GapAssessment/src/theme/tokens.ts` - optional small token addition only if the ordinal/card pattern needs a shared value
- `GapAssessment/src/screens/__tests__/criticalPath.test.tsx` - updated assertions for home copy, progress labels, review access, and review-owned retake
