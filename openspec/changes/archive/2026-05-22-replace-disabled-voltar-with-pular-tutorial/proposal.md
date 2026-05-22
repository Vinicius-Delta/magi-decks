## Why

The onboarding flow currently shows a disabled `Voltar` control in the first step, which reads like an unfinished action and does not help users who want to move on quickly. Replacing it with a real `Pular tutorial` button gives users an explicit escape hatch without changing the main tutorial flow for everyone else.

## What Changes

- Replace the disabled `Voltar` control in onboarding with an enabled `Pular tutorial` button.
- Make the new button skip the remaining onboarding path and take the user to the next app entry point.
- Keep the primary tutorial progression unchanged for users who continue through the onboarding steps.
- Preserve the existing visual style as much as possible so the change stays focused and low-risk.

## Capabilities

### New Capabilities
- `intro-onboarding`: Onboarding flow behavior that lets users skip the tutorial and continue to the main app path.

## Impact

- `GapAssessment/src/screens/OnboardingScreen.tsx` will need updated button copy and behavior.
- `GapAssessment/src/screens/__tests__/onboardingFlow.test.tsx` may need updates to reflect the new skip action.
- `openspec/specs/intro-onboarding/spec.md` will define the onboarding skip behavior.
