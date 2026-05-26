## Why

The current all-approved `ReviewScreen` state relies mostly on header text, so it does not visually communicate that the diagnostic round is complete. A dedicated completed-deck success state will make the zero-issues outcome feel clearer and more satisfying while staying inside the app's restrained diagnostic language.

## What Changes

- Add a visually distinct all-approved result panel for completed decks with zero flagged review items.
- Use a closed completed-deck visual metaphor instead of a generic approval seal, trophy, certificate, or celebratory badge.
- Preserve existing review navigation, retake confirmation, locale behavior, reduced-motion behavior, and shared frame layout.
- Keep the scope limited to the all-approved `ReviewScreen` state.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `review-summary`: Add a requirement for the all-approved review state to render a completed-deck success panel with localized count/supporting copy and unchanged retake access.

## Impact

- Affected code: `GapAssessment/src/screens/ReviewScreen.tsx`, `GapAssessment/src/i18n/translations.ts`, and review screen tests.
- APIs, storage, navigation, and dependencies remain unchanged.
