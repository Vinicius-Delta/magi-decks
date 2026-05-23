## 1. Localization Foundation

- [ ] 1.1 Add locale model with supported locales `pt-BR` and `en`.
- [ ] 1.2 Add locale resolution flow: saved preference -> device locale -> `pt-BR`.
- [ ] 1.3 Add translation dictionaries for shared UI strings.
- [ ] 1.4 Add persistence API for language preference.

## 2. UI Copy Migration

- [ ] 2.1 Migrate `HomeScreen` copy and accessibility strings to translation keys.
- [ ] 2.2 Add language switch action to Home submenu with immediate runtime update.
- [ ] 2.3 Migrate `OnboardingScreen` copy and accessibility strings.
- [ ] 2.4 Migrate `CardScreen` copy and accessibility strings.
- [ ] 2.5 Migrate `ReviewScreen` copy and accessibility strings.
- [ ] 2.6 Migrate shared error/empty/loading copy used in the diagnostic flow.

## 3. Deck Content Localization

- [ ] 3.1 Add bilingual deck sources for `curriculo`, `linkedin`, and `portfolio`.
- [ ] 3.2 Ensure locale deck sources preserve deck IDs and card IDs/order parity.
- [ ] 3.3 Update runtime deck loader to read localized content for the active locale.

## 4. Tests And Spec Updates

- [ ] 4.1 Update flow tests that currently assert Portuguese literals to locale-aware assertions.
- [ ] 4.2 Add tests that guarantee deck-content parity between `pt-BR` and `en`.
- [ ] 4.3 Add tests for language preference persistence and Home submenu switching.
- [ ] 4.4 Add OpenSpec deltas for modified capabilities: `deck-assessment`, `onboarding-screen`, `review-summary`, and `local-progress`.
- [ ] 4.5 Verify no regression in flow: Onboarding -> Home -> Card -> Review in both locales.
