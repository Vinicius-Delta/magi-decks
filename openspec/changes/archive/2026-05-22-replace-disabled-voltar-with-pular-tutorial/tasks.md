## 1. Onboarding flow

- [x] 1.1 Update `OnboardingScreen.tsx` so the first step shows `Pular tutorial` instead of a disabled `Voltar` button.
- [x] 1.2 Wire the skip action to the existing mode-aware onboarding exit path so first-run and review-mode behavior stay consistent.

## 2. Verification

- [x] 2.1 Update `onboardingFlow.test.tsx` to cover the new first-step skip action.
- [x] 2.2 Verify the existing onboarding progression still works after the label change.
