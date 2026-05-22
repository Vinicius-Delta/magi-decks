## Why

The app already uses the "Primeiro passo" instruction on the card screen, but the onboarding flow does not prepare users with the same guidance. Adding the same instruction to onboarding gives users the swipe/tap expectation earlier, reducing first-use friction without changing the diagnostic flow itself.

## What Changes

- Add the same first-step instruction copy used on `CardScreen` to `OnboardingScreen`.
- Keep the wording and intent aligned with the card-screen guidance so users see one consistent prompt before they start the deck.
- Leave navigation, onboarding progression, and card response behavior unchanged.

## Capabilities

### New Capabilities
- `intro-onboarding`: Onboarding screen content and guidance presented before the diagnostic flow starts.

## Impact

- `GapAssessment/src/screens/OnboardingScreen.tsx` will gain the first-step guidance copy and any supporting layout needed to show it.
- `GapAssessment/src/screens/CardScreen.tsx` may stay unchanged if the guidance is duplicated rather than moved.
- `GapAssessment/src/screens/__tests__/onboardingFlow.test.tsx` may need updates if it asserts the onboarding copy or layout.
- `openspec/specs/intro-onboarding/spec.md` will be added to define the onboarding guidance requirement.
