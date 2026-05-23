## Why

Screen titles currently drift across the assessment flow, mixing different sizes, weights, and spacing for roles that should feel related. This makes the app feel less cohesive exactly where users move between onboarding, decks, cards, and review in one short diagnostic session.

## What Changes

- Define a shared 2-tier title system for the main app surfaces:
  - `Screen Header Title` for screen-level headers
  - `Prompt Title` for in-card prompt titles
- Normalize title usage across:
  - `OnboardingScreen`
  - `HomeScreen`
  - `CardScreen`
  - `ReviewScreen`
- Preserve existing navigation, motion, swipe behavior, and completion flows.
- Keep compact fallback behavior for long onboarding and card prompt titles.
- Leave deck card titles on Home, stacked review item titles, and empty-state display text out of scope.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `deck-assessment`: Home and Card screen title roles are normalized through shared typography roles.
- `onboarding-screen`: Onboarding step titles use the shared prompt-title role with compact fallback behavior.
- `review-summary`: Review screen heading uses the shared screen-header title role.

## Impact

- Affected code:
  - `GapAssessment/src/theme/tokens.ts`
  - `GapAssessment/src/screens/HomeScreen.tsx`
  - `GapAssessment/src/screens/CardScreen.tsx`
  - `GapAssessment/src/screens/OnboardingScreen.tsx`
  - `GapAssessment/src/screens/ReviewScreen.tsx`
- Affected tests:
  - theme-level tests covering shared typography exports if added
  - existing screen and flow tests that exercise Onboarding, Home, Card, and Review
- Dependencies/systems:
  - existing React Native theme and screen styling only
  - no new external dependencies required
