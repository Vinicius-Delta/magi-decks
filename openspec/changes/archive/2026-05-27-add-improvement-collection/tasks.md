## 1. Global Navigation

- [x] 1.1 Add route/types support for a top-level Improvement Collection destination.
- [x] 1.2 Add localized Global Navigation labels for Deck Catalog and Improve in `pt-BR` and `en`.
- [x] 1.3 Render Global Navigation on Deck Catalog and Improvement Collection only.
- [x] 1.4 Ensure Global Navigation is absent from Card and Review screens.
- [x] 1.5 Ensure the Improve destination is always visible and has no flagged-card count or badge.

## 2. Collection Data

- [x] 2.1 Add a focused collection builder that reads latest local saved progress for visible First-Class Decks.
- [x] 2.2 Match saved answers to Cards by Card ID and ignore position, carousel index, prompt text, and localized display text.
- [x] 2.3 Include only answered Cards whose latest saved response is `preciso-melhorar`.
- [x] 2.4 Include flagged answered Cards from incomplete and completed decks while excluding unanswered future Cards.
- [x] 2.5 Exclude archived results, hidden decks, removed decks, and non-first-class decks.
- [x] 2.6 Preserve Deck Catalog order and original Card order when building the collection.

## 3. Improvement Collection Screen

- [x] 3.1 Create the read-only Improvement Collection screen reached from the Improve destination.
- [x] 3.2 Render the Unstarted Improvement State when no visible First-Class Deck has local saved progress.
- [x] 3.3 Render the Clear Improvement State when saved progress exists but no Cards are flagged.
- [x] 3.4 Render each collected Card with Source Deck Title, `affirmacao`, `dica`, and `passos`.
- [x] 3.5 Omit mark-as-improved controls and source-deck jump actions from collected Cards.

## 4. Carousel Interaction

- [x] 4.1 Add the first 3D carousel presentation for collected Cards.
- [x] 4.2 Support swipe or drag gestures to move between Cards.
- [x] 4.3 Support keyboard arrow navigation.
- [x] 4.4 Stop navigation at the first and last Card without infinite looping.
- [x] 4.5 Ensure the carousel does not auto-rotate and shows no visible next or previous buttons.
- [x] 4.6 Add carousel position persistence only if it is trivial within the screen state.

## 5. Verification

- [x] 5.1 Add tests for localized Global Navigation labels and destination visibility.
- [x] 5.2 Add tests that Global Navigation is absent from Card and Review screens.
- [x] 5.3 Add tests for collection building from latest local saved progress by Card ID.
- [x] 5.4 Add tests for incomplete deck inclusion, unanswered Card exclusion, archived result exclusion, and confirmed Card removal.
- [x] 5.5 Add tests for Deck Catalog ordering and original Card ordering.
- [x] 5.6 Add tests for Unstarted and Clear Improvement States.
- [x] 5.7 Add tests for read-only full Card rendering and absence of source-deck jump actions.
- [x] 5.8 Manually QA mobile and web layouts for carousel readability, no text overlap, no visible navigation buttons, keyboard arrows, and boundary behavior.
