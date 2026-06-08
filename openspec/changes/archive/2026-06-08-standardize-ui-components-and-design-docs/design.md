## Context

Gap Assessment is a mobile-first diagnostic app. Its current visual system is already encoded in `tokens.ts`, `layout.ts`, and several production components, but production screens still own many local UI definitions for repeated card, button, header, progress, state, and deck-theme patterns.

The most visible duplication appears across Home, Card, Onboarding, Review, and Entry Ritual:

- Home, Card, Review, ReviewFocusCard, and ImprovementReviewStack each define deck theme maps.
- Card and Onboarding both implement a stacked paper card, segmented progress, swipe labels, detached action row, and prompt intro block.
- Card and Review both implement similar centered headers, icon back buttons, primary/secondary actions, and error states.
- Entry Ritual has specialized ritual surfaces but also repeats card-stack and button primitives that should share the same system contract.
- `DESIGN.md`, `DESIGN.json`, and `docs/design-system.html` drift from `tokens.ts` and from each other.

This is a cross-cutting design-system refactor. It should preserve existing product behavior while reducing local visual invention.

## Goals / Non-Goals

**Goals:**

- Introduce shared card and button components with a small named variant set.
- Make screen files focus on data, navigation, animation orchestration, and composition instead of primitive styling.
- Centralize deck identity themes in one module.
- Keep the diagnostic deck pattern distinctive and reusable.
- Reduce production variants by requiring every card/button variant to have a named product role.
- Keep preview-only experiments from expanding the production design vocabulary.
- Align `DESIGN.md`, `DESIGN.json`, and `docs/design-system.html` with `tokens.ts` and the selected production component system.
- Verify the refactor through focused component tests plus existing critical-path and screen tests.

**Non-Goals:**

- Redesign the product visual direction.
- Change saved progress, onboarding state, review eligibility, locale behavior, haptics, sonic feedback, or navigation outcomes.
- Add a third-party component library.
- Replace every specialized surface with a single generic `Card`.
- Remove useful development previews unless they are stale and no longer serve implementation decisions.

## Decisions

### 1. Use Small Shared Primitives Instead Of One Generic Card

Create shared card primitives with product roles:

- `SurfaceCard`: bordered paper container for neutral content.
- `StackedPaperCard`: two decorative paper layers plus a foreground content slot.
- `StateCard`: empty, loading, locked, error, or completion state content.
- `PromptCard` or `DiagnosticPromptCard`: assessment/onboarding prompt content using the prompt-title role and divider/body spacing contract.
- `DeckSummaryCard`: Home deck summary and progress card.
- `ReviewActionCard`: expandable review/focus item surface.

Alternative considered: one highly configurable `Card` component. That would reduce files but move screen-specific variance into props, recreating the current problem under a shared name.

### 2. Use Named Button Variants With A Hard Variant Contract

Create `AppButton` and `IconButton` with this small variant set:

- `primary`: confirmed forward action.
- `secondary`: back, cancel, neutral action.
- `warning`: destructive, retry, or needs-attention action.
- `decisionYes`: binary confirmation (`Ja fiz` / completed).
- `decisionNo`: binary needs-work action (`Preciso melhorar`).
- `icon`: compact navigation/menu/close affordance, implemented by `IconButton`.

Each variant must define default, pressed, disabled, busy/loading where applicable, accessibility role/state, minimum hit target, radius, border, background, text role, and allowed semantic use.

Alternative considered: keep screen-local button styles but share token constants. That would not prevent drift because screens could still combine tokens differently.

### 3. Centralize Deck Identity Themes

Move deck identity mapping to a shared module, likely `src/theme/deckThemes.ts`.

The module should expose:

- `getDeckTheme(deckId)`
- `DECK_THEMES`
- helpers for softened deck tint styles used on Card, Review, Entry Ritual, and review/focus cards

The shared deck theme module should be the only production source of `curriculo`, `portfolio`, and `linkedin` theme lookup.

Alternative considered: keep duplicated maps in each screen because they are short. This is cheap locally but expensive system-wide because deck identity changes must be applied in many files.

### 4. Keep Screen-Specific Animation, Share Static Structure

Shared components should own static visual contracts and common accessibility/state handling. Screens may continue to own orchestration logic such as screen entrance, swipe progress, stagger timing, card transition values, and route-specific timing.

For example:

- `StackedPaperCard` owns decorative layer structure and base styles.
- `CardScreen` owns the current card swipe gesture and response transition.
- `OnboardingScreen` owns step transition behavior.
- `ReviewScreen` owns review list reveal timing.
- `EntryRitual` owns reveal, lock, reminder, and completion state timing.

Alternative considered: move all animation into shared components. That would overfit the components to current screens and make the refactor riskier.

### 5. Treat Preview Variants As Experiments

Production should have one selected review layout and one selected review expand-motion behavior. Preview routes may remain for development, but they must not imply production-supported variants.

Implementation should either:

- remove stale preview variants that are no longer useful, or
- keep them behind explicit experiment labels and docs that separate them from the production component vocabulary.

The selected production review pattern remains the checklist accordion unless implementation discovers a newer production decision.

Alternative considered: leave all preview variants unchanged. That keeps exploration history but weakens the purpose of reducing variants.

### 6. Make Design Docs Follow Code Tokens

`tokens.ts` is the source of truth for current code tokens. Design docs should be updated to match code rather than preserve older “smoked olive” or stale values.

Required doc updates:

- `DESIGN.md`: align token values, component vocabulary, variant rules, and docs around shared cards/buttons.
- `DESIGN.json`: replace stale canonical values and narrative with the current warm paper system and shared component roles.
- `docs/design-system.html`: remove undefined tokens, align examples with shared components, and distinguish production components from preview experiments.

Alternative considered: update docs first and refactor code later. That risks another round of doc drift if implementation changes details.

## Risks / Trade-offs

- Over-abstraction creates heavy generic components -> Keep variants role-based and avoid props that only serve one screen.
- Refactor breaks subtle animation behavior -> Share static structure first, then migrate screen-by-screen with existing tests after each screen.
- Accessibility regressions in shared buttons/cards -> Centralize role, disabled, busy, pressed, and hit-target behavior in components and test it.
- Docs still drift from code -> Add token/component drift checks where practical and make `tokens.ts` the source of truth.
- Preview cleanup removes useful design exploration context -> Remove only stale variants, or keep them explicitly labeled as experiments.
- Visual consistency flattens the app personality -> Preserve the Diagnostic Deck and Entry Ritual as signature patterns composed from shared primitives.

## Migration Plan

1. Add shared UI primitives and deck theme module without changing screen behavior.
2. Add focused tests for button variants, stacked card layers, segmented progress, deck theme lookup, and prompt intro spacing.
3. Migrate Card and Onboarding first because they share the strongest stacked-card/action-row structure.
4. Migrate Review shared header/actions/state cards and keep the existing production checklist accordion behavior.
5. Migrate Home deck summary cards and any repeated menu/action buttons that fit the shared contract.
6. Migrate Entry Ritual only where shared primitives match existing behavior; keep ritual-specific reveal and lock surfaces specialized.
7. Reduce or quarantine preview-only review layout/motion variants.
8. Update `DESIGN.md`, `DESIGN.json`, and `docs/design-system.html` to match final code.
9. Run typecheck and the focused critical-path/screen/component tests.

Rollback strategy: because this is an internal refactor with no storage/API migration, rollback is restoring the previous screen-local implementations. Tasks should be sequenced so each screen migration can be reverted independently.

## Open Questions

- Should stale review preview variants be deleted, or retained under an explicit experiment boundary for future comparison?
- Should the design docs be updated manually for this change, or should a small generation/check script be added to prevent token drift?
- Should `AppButton` expose a full-width mode, or should width remain a layout concern owned by button rows and screens?
