## 1. Shared Screen Frame Contract

- [x] 1.1 Add shared layout frame helpers/tokens in `GapAssessment/src/theme/layout.ts` for horizontal (`SPACING.screen`) and safe-area-aware vertical spacing.
- [x] 1.2 Define one shared web foreground width rule (centered max-content-width behavior) consumed by app surfaces.

## 2. Screen Migration

- [x] 2.1 Migrate `GapAssessment/src/screens/HomeScreen.tsx` container framing to the shared contract.
- [x] 2.2 Migrate `GapAssessment/src/screens/CardScreen.tsx` container framing to the shared contract and remove percentage-based insets.
- [x] 2.3 Migrate `GapAssessment/src/screens/OnboardingScreen.tsx` container framing to the shared contract.
- [x] 2.4 Migrate `GapAssessment/src/screens/ReviewScreen.tsx` container framing to the shared contract.

## 3. Consistency Cleanup

- [x] 3.1 Remove local per-screen padding formulas that are replaced by the shared frame helper.
- [x] 3.2 Ensure web max-width handling is aligned across Onboarding, Home, Card, and Review without changing native layout rules.

## 4. Verification

- [x] 4.1 Update or add tests validating consistent framing across all `RootNavigator` screens.
- [ ] 4.2 Verify no regression in flow: Onboarding -> Home -> Card -> Review -> Home.
- [ ] 4.3 Verify card actions, onboarding completion behavior, and review actions remain unchanged.
- [x] 4.4 Run relevant `GapAssessment` test suites and confirm green results.
