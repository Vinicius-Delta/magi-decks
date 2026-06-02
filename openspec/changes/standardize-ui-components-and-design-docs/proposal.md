## Why

Gap Assessment has a clear visual direction, but production screens still recreate cards, buttons, headers, progress tracks, deck theme maps, and state surfaces locally. This makes the app harder to keep consistent, encourages screen-specific variants, and has already created drift between the code tokens and the design-system documents.

This change standardizes the app around shared UI components for cards, buttons, and diagnostic surfaces while preserving the product's signature stacked-card diagnostic flow.

## What Changes

- Introduce a shared component contract for app buttons, icon buttons, card surfaces, stacked paper cards, segmented progress, screen headers, and empty/error states.
- Refactor production screens to compose shared components instead of redefining button and card skins locally.
- Centralize deck identity themes (`curriculo`, `portfolio`, `linkedin`) in one shared module.
- Preserve the existing diagnostic behavior, navigation outcomes, local storage, localization, haptics, and sonic feedback.
- Reduce production variants by limiting card and button variants to named product roles.
- Quarantine or remove stale preview-only layout and motion variants that are no longer used for production decisions.
- Update `DESIGN.md`, `DESIGN.json`, and `docs/design-system.html` so they match `tokens.ts`, the shared component vocabulary, and the selected production patterns.
- Add focused tests that catch component-token drift and verify the migrated screens still render the expected shared patterns.

## Capabilities

### New Capabilities
- `ui-component-system`: Shared app UI components, variant contracts, deck theme centralization, and design-document synchronization requirements.

### Modified Capabilities
- `deck-assessment`: Home and Card production surfaces must use shared card, button, progress, header, and deck-theme primitives while preserving assessment behavior.
- `onboarding-screen`: Onboarding must use shared stacked-card, progress, and button primitives while preserving step progression behavior.
- `review-summary`: Review must use shared header, action, state, and review-card primitives while preserving checklist accordion behavior.
- `entry-ritual`: Entry Ritual must reuse shared card, button, and deck-theme primitives where they match the production component vocabulary while preserving ritual-specific behavior.
- `dev-preview-route`: Preview routes must distinguish selected production patterns from archived experiments so preview variants do not expand the production design vocabulary.

## Impact

- Affected code:
  - `GapAssessment/src/theme/tokens.ts`
  - `GapAssessment/src/theme/layout.ts`
  - new shared UI/component modules under `GapAssessment/src/components`
  - `GapAssessment/src/screens/HomeScreen.tsx`
  - `GapAssessment/src/screens/CardScreen.tsx`
  - `GapAssessment/src/screens/OnboardingScreen.tsx`
  - `GapAssessment/src/screens/ReviewScreen.tsx`
  - `GapAssessment/src/screens/ImprovementCollectionScreen.tsx`
  - preview route modules under `GapAssessment/src/screens/reviewLayouts` and `GapAssessment/src/screens/reviewExpandMotion`
- Affected docs:
  - `DESIGN.md`
  - `DESIGN.json`
  - `docs/design-system.html`
- Affected tests:
  - existing screen tests for Home, Card, Onboarding, Review, global navigation, and critical path
  - new or updated component tests for shared buttons, cards, progress, deck themes, and design-token drift
- No new runtime dependency is expected.
- No storage, API, or navigation contract change is intended.
