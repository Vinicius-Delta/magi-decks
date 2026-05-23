## Context

The app currently embeds Portuguese strings directly in screens and deck-content JSON files. This makes copy updates difficult and blocks English rendering for both UI and deck guidance.

The design must support:
- deterministic locale resolution
- explicit user override from Home submenu
- full deck-content localization
- no regressions in deck progress, storage, and diagnostics

## Goals

- Provide complete `pt-BR` and `en` coverage for all user-facing copy.
- Preserve existing behavior for deck IDs, answers, and review calculations.
- Make language choice visible and controllable from Home submenu.

## Non-Goals

- Adding more than two locales in this change.
- Rewriting diagnostic logic, scoring, or navigation structure.
- Runtime machine translation.

## Decisions

### 1) Locale model

- Supported locales: `pt-BR` and `en`.
- Resolution order:
  1. persisted user preference
  2. device locale mapping
  3. default `pt-BR`

### 2) Manual switch entry point

- Add language action in Home submenu.
- User can switch between `Português (BR)` and `English`.
- Changing language re-renders current app session immediately.

### 3) Translation architecture

- Introduce a lightweight i18n module with:
  - typed translation keys for UI strings
  - translation dictionaries for `pt-BR` and `en`
  - locale state + setter
- Keep the API simple and local to this app; no speculative abstraction.

### 4) Deck-content localization

- Keep `deck.id` and `card.id` stable.
- Store deck content per locale, then map selected locale content into runtime deck model.
- Ensure shape parity between locales (`id`, card order, and count must match).

### 5) Testing strategy

- Replace fragile hardcoded Portuguese assertions where needed with locale-aware expectations.
- Add parity checks to guarantee every deck/card exists in both locales.
- Add preference persistence tests.

## Risks And Mitigations

- Risk: Missing translation keys or mismatched deck structures.
  - Mitigation: compile-time key typing + runtime parity checks in tests.
- Risk: Language switch breaks progress/state.
  - Mitigation: keep IDs stable and avoid language-dependent storage keys.
- Risk: Accessibility labels drift from visible text.
  - Mitigation: include a11y strings in same translation source and test key screens.

## Rollout Notes

- Ship both locales together to avoid mixed-language experiences.
- Verify manually on:
  - first launch with no saved preference
  - switching language from Home submenu
  - completing a deck and opening review in both locales
