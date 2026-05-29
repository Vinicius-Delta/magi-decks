## 1. Content model and generated data

- [x] 1.1 Extend the deck card schema, shared types, and deck generator to carry both the interrogative assessment title and the imperative follow-up title for each localized card.
- [x] 1.2 Update the deck content files for supported locales so every card includes the new imperative title variant without changing deck IDs, card IDs, or card order.
- [x] 1.3 Update generator and parity tests to validate the new bilingual title fields.

## 2. Surface rendering and data propagation

- [x] 2.1 Keep `CardScreen` bound to the interrogative card-title variant and preserve existing title layout and compact fallback behavior.
- [x] 2.2 Update review-oriented data builders and UI surfaces to use the imperative title variant for flagged-card titles.
- [x] 2.3 Update Entry Ritual focus snapshots, storage payloads, and UI rendering so revealed and resumed focus cards use the imperative title variant.

## 3. Verification

- [x] 3.1 Update affected screen and data tests to assert the correct title variant appears on `CardScreen`, review surfaces, and Entry Ritual.
- [x] 3.2 Run the relevant `GapAssessment` test coverage for deck generation, localized deck parity, review surfaces, and Entry Ritual behavior.
