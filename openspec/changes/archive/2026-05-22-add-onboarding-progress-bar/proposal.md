## Why

The onboarding screen currently explains the flow, but it does not show where the user is within the two-step sequence. Reusing the segmented progress style from `CardScreen` gives users the same orientation cue they already see during the diagnostic flow, without changing onboarding behavior.

## What Changes

- Add a segmented progress bar to `OnboardingScreen`.
- Match the progress bar style and placement to the existing `CardScreen` progress treatment.
- Keep onboarding copy, navigation, swipe behavior, completion state, and persistence unchanged.

## Capabilities

### New Capabilities
- `onboarding-progress-bar`: Onboarding screen progress indicator that mirrors the segmented style used on `CardScreen`.

## Impact

- `GapAssessment/src/screens/OnboardingScreen.tsx` will render the new progress indicator and related styling.
- `GapAssessment/src/screens/__tests__/onboardingFlow.test.tsx` may need updates if it asserts the onboarding layout.
- `openspec/specs/onboarding-progress-bar/spec.md` will define the new progress indicator requirement.
