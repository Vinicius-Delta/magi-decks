## Why

Screen and prompt titles were styled inconsistently across onboarding, home, card, and review flows, which made typography behavior harder to maintain and visually less cohesive. We need shared title roles now to standardize behavior and keep long titles readable without introducing new text components.

## What Changes

- Add shared theme title roles for screen headers and prompt titles in the GapAssessment theme layer.
- Add a compact prompt-title variant/helper for long titles used in onboarding and card contexts.
- Migrate `HomeScreen`, `CardScreen`, `OnboardingScreen`, and `ReviewScreen` title usage to shared title roles.
- Add OpenSpec delta coverage for title-role behavior in deck assessment, onboarding, and review capabilities.
- Verify title rendering in the main flow and confirm long-title compact fallback remains readable.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `deck-assessment`: Require shared title-role usage for deck header and affirmation title, including compact fallback for long prompt titles.
- `onboarding-screen`: Require onboarding title typography to use the shared prompt-title role with compact fallback behavior for long content.
- `review-summary`: Require review header title typography to use the shared screen-header title role.

## Impact

- Affected code:
  - GapAssessment theme typography role exports/helpers
  - `HomeScreen`, `CardScreen`, `OnboardingScreen`, and `ReviewScreen` title rendering
- Affected specs:
  - Delta specs for `deck-assessment`, `onboarding-screen`, and `review-summary`
- No API or dependency changes expected.
