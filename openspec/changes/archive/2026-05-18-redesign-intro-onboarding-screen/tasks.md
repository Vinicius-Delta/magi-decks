## 1. Navigation Gating

- [ ] 1.1 Add onboarding route(s) to the root navigation flow
- [ ] 1.2 Gate first launch so onboarding is shown before Home until completed
- [ ] 1.3 Route onboarding completion CTA (`Começar diagnóstico`) to Home
- [ ] 1.4 Verify existing Home -> Card -> Review navigation remains unchanged after onboarding completion

## 2. Onboarding Screens (Static PT-BR)

- [ ] 2.1 Implement exactly two static onboarding screens in Brazilian Portuguese
- [ ] 2.2 Add forward navigation and back navigation between onboarding screens
- [ ] 2.3 Ensure final screen uses CTA label exactly `Começar diagnóstico`
- [ ] 2.4 Ensure onboarding uses existing visual language and reduced-motion expectations

## 3. Persistence

- [ ] 3.1 Store onboarding completion state locally
- [ ] 3.2 Load onboarding completion state at app startup to determine initial route
- [ ] 3.3 Implement onboarding reset operation that clears only onboarding completion state

## 4. Home 3-Dots Menu

- [ ] 4.1 Add a 3-dots overflow menu to Home (if not already present)
- [ ] 4.2 Add `Rever onboarding` action that opens onboarding flow on demand
- [ ] 4.3 Add `Reset onboarding` action that resets onboarding completion state
- [ ] 4.4 Confirm reset does not modify deck progress or metrics

## 5. Validation

- [ ] 5.1 Test first-launch flow: app opens onboarding before Home
- [ ] 5.2 Test completion flow: `Começar diagnóstico` lands on Home and user can tap a deck
- [ ] 5.3 Test reopen flow from Home menu
- [ ] 5.4 Test reset flow from Home menu and confirm onboarding appears again on next app start
- [ ] 5.5 Run/update tests for navigation and storage behavior impacted by onboarding
