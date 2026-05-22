## Why

The onboarding screen currently shows a large ghosted step number inside the card. The screen already communicates progress through the step copy and the action buttons, so the number is redundant and reads as visual noise instead of useful orientation.

## What Changes

- Remove the large ghosted step number from the onboarding card body.
- Keep the two-step onboarding flow, swipe gestures, button actions, and navigation behavior unchanged.
- Preserve the current copy, progression, and completion behavior on first run and review entry.

## Capabilities

### New Capabilities
- `onboarding-screen`: onboarding screen presentation, step progression, and completion behavior.

### Modified Capabilities
- None

## Impact

- `GapAssessment/src/screens/OnboardingScreen.tsx` will lose the decorative ghost number and its dedicated style.
- `GapAssessment/src/screens/__tests__/onboardingFlow.test.tsx` may need updates if it asserts the visual step treatment.
- `openspec/specs/onboarding-screen/spec.md` will be added to define the onboarding screen requirement.
