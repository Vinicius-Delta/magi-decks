## 1. Shared Foundations

- [x] 1.1 Create `src/theme/deckThemes.ts` with `DECK_THEMES`, `getDeckTheme(deckId)`, and shared softened tint helpers for production deck identity.
- [x] 1.2 Add shared button components for `primary`, `secondary`, `warning`, `decisionYes`, `decisionNo`, and icon actions.
- [x] 1.3 Add shared card/surface components for `SurfaceCard`, `StackedPaperCard`, `StateCard`, diagnostic prompt cards, deck summary cards, and review action cards.
- [x] 1.4 Add shared `SegmentedProgress`, `PromptIntroBlock`, and screen/header primitives needed by the migrated screens.
- [x] 1.5 Add focused component tests for button variants, card layer structure, segmented progress states, prompt intro spacing, and deck theme lookup.

## 2. Screen Migration

- [x] 2.1 Refactor `CardScreen` to use shared stacked card, diagnostic prompt, segmented progress, decision buttons, icon back button, state/error actions, and centralized deck themes.
- [x] 2.2 Refactor `OnboardingScreen` to use shared stacked card, diagnostic prompt, segmented progress, and button primitives while preserving step and swipe behavior.
- [x] 2.3 Refactor `ReviewScreen` to use shared header, icon back button, state surfaces, app actions, and review action card contracts while preserving checklist accordion behavior.
- [x] 2.4 Refactor `HomeScreen` deck cards and repeated actions to use shared deck summary cards, buttons, icon actions, and centralized deck themes where applicable.
- [x] 2.5 Refactor `ImprovementCollectionScreen`, `ReviewFocusCard`, and `ImprovementReviewStack` to use shared cards, buttons, and centralized deck themes where the shared contracts match existing ritual/focus behavior.

## 3. Variant Reduction

- [x] 3.1 Review `reviewLayouts` and `reviewExpandMotion` preview variants and identify which pattern is production-selected.
- [x] 3.2 Remove stale preview variants or quarantine them behind an explicit experiment boundary without changing production navigation.
- [x] 3.3 Update preview route labels or shell copy so development previews distinguish experiments from production components.

## 4. Design Documentation

- [x] 4.1 Update `DESIGN.md` to match `tokens.ts`, the shared cards/buttons vocabulary, centralized deck themes, and the production variant rules.
- [x] 4.2 Update `DESIGN.json` to remove stale smoked-olive canonical values and describe the current warm paper production system.
- [x] 4.3 Update `docs/design-system.html` to remove undefined tokens, align examples with shared production components, and label preview-only patterns as experiments.
- [x] 4.4 Add or update a token/document drift check where practical, or document `tokens.ts` as the explicit source of truth if generation is deferred.

## 5. Verification

- [x] 5.1 Run `npm run typecheck` in `GapAssessment`.
- [x] 5.2 Run focused component and screen tests for Home, Card, Onboarding, Review, Entry Ritual, and preview routing.
- [x] 5.3 Run `npm run test:critical` in `GapAssessment`.
- [x] 5.4 Verify no production screen defines duplicate deck theme maps or repeated button/card skins covered by shared components.
- [x] 5.5 Verify `DESIGN.md`, `DESIGN.json`, and `docs/design-system.html` all match the final production token and component vocabulary.
