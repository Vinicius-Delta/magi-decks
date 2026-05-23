## 1. Shared Title Roles

- [x] 1.1 Add shared title-role exports in the `GapAssessment` theme layer for `screenHeaderTitle` and `promptTitle`.
- [x] 1.2 Add a compact prompt-title variant or helper for long onboarding and card titles without creating a new text component.

## 2. Screen Migration

- [x] 2.1 Migrate the `HomeScreen` top header title to the shared screen-header title role.
- [x] 2.2 Migrate the `CardScreen` deck header title to the shared screen-header title role.
- [x] 2.3 Migrate the `CardScreen` affirmation title and compact fallback to the shared prompt-title role.
- [x] 2.4 Migrate the `OnboardingScreen` title and compact fallback to the shared prompt-title role.
- [x] 2.5 Migrate the `ReviewScreen` header title to the shared screen-header title role.

## 3. Specification And Verification

- [x] 3.1 Add OpenSpec delta files for `deck-assessment`, `onboarding-screen`, and `review-summary` describing the shared title-role behavior.
- [x] 3.2 Add or update theme-level tests if the shared title roles are exported in a directly testable way.
- [x] 3.3 Verify no regression in flow: Onboarding -> Home -> Card -> Review.
- [x] 3.4 Verify long onboarding and card titles still fit cleanly with compact fallback behavior.
