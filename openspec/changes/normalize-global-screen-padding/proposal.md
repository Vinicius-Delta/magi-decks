## Why

Screen-edge spacing is currently inconsistent across the four app surfaces in `RootNavigator` (`Onboarding`, `Home`, `Card`, and `Review`). Today the app mixes token-based paddings, fixed offsets, and percentage-based insets, which creates uneven gutters and vertical framing between steps of the same flow.

## What Changes

- Define one shared screen frame contract for app surfaces:
  - Horizontal gutter: `SPACING.screen`
  - Vertical framing: shared safe-area-aware top and bottom spacing behavior
- Unify web foreground framing so all four screens follow one consistent centered max-width content policy.
- Apply this contract consistently to:
  - `OnboardingScreen`
  - `HomeScreen`
  - `CardScreen`
  - `ReviewScreen`
- Keep existing interaction semantics unchanged:
  - card actions
  - onboarding completion behavior
  - review actions and flow

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `deck-assessment`: Home and Card surfaces use the shared screen frame contract.
- `onboarding-screen`: Onboarding surface uses the shared screen frame contract.
- `review-summary`: Review surface uses the shared screen frame contract.
- `web-mobile-content-width`: web foreground content width policy is unified across all app surfaces in `RootNavigator`.

## Impact

- Affected code:
  - `GapAssessment/src/theme/layout.ts`
  - `GapAssessment/src/screens/HomeScreen.tsx`
  - `GapAssessment/src/screens/CardScreen.tsx`
  - `GapAssessment/src/screens/OnboardingScreen.tsx`
  - `GapAssessment/src/screens/ReviewScreen.tsx`
- Affected tests:
  - screen layout and flow tests covering onboarding, home, card, and review navigation behavior
- Dependencies/systems:
  - existing React Native / React Navigation / safe-area handling only
  - no new external dependencies required
