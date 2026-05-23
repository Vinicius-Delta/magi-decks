## Why

The app currently ships only Portuguese copy and deck content. Users who prefer English cannot complete the diagnostic experience with consistent comprehension across onboarding, home, card answers, and review.

Adding full bilingual support is required to make the product usable for both Portuguese- and English-speaking users without changing existing diagnostic logic.

## What Changes

- Add full localization support for `pt-BR` and `en`.
- Localize all user-facing strings in the app flow:
  - onboarding
  - home
  - card/assessment
  - review
  - accessibility labels and hints
  - error and empty states
- Localize all deck content (`title`, `affirmacao`, `dica`, `passos`) for all decks.
- Add manual language switch in the Home screen submenu.
- Add locale fallback behavior and persist the user-selected language.
- Keep existing deck IDs, scoring rules, progress behavior, and storage semantics unchanged.

## Capabilities

### New Capabilities

- `localization`: Runtime locale resolution, translation lookup, and explicit user language override.

### Modified Capabilities

- `deck-assessment`: Deck copy and in-flow copy render in selected language while preserving diagnostic behavior.
- `onboarding-screen`: Onboarding text and hints render in selected language.
- `review-summary`: Review summary copy, actions, and feedback render in selected language.
- `local-progress`: Language preference is persisted and reused in future sessions.

## Impact

- Affected code:
  - `GapAssessment/src/screens/HomeScreen.tsx`
  - `GapAssessment/src/screens/OnboardingScreen.tsx`
  - `GapAssessment/src/screens/CardScreen.tsx`
  - `GapAssessment/src/screens/ReviewScreen.tsx`
  - `GapAssessment/src/data/decks/*`
  - new i18n/localization modules and locale assets
  - storage module for language preference
- Affected tests:
  - screen and flow tests that assert Portuguese literals today
  - deck-content coverage tests
  - storage tests for persisted language setting
- Dependencies/systems:
  - no external translation service required
  - may use existing Expo/React Native locale APIs already available in project
