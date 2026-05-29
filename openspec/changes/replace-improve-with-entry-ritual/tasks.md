## 1. Navigation And Contract Cleanup

- [x] 1.1 Replace the production `Improve` top-level destination with `Entry Ritual` in navigation routes, labels, and top-level screen wiring.
- [x] 1.2 Remove or disconnect production `Improve` / `Improvement Collection` entry paths so they no longer appear as live v1 behavior.
- [x] 1.3 Keep the legacy masonry preview route available only in web development mode and detached from production navigation.

## 2. Entry Ritual Recommendation Logic

- [x] 2.1 Build Entry Ritual candidate loading from latest local saved progress for currently visible decks using only flagged, openable cards.
- [x] 2.2 Implement the one-time Ritual Evidence Gate and locked-state behavior before first unlock.
- [x] 2.3 Implement deterministic `Next Focus` selection with current Deck Catalog order, unavailable-card skipping, and the Focus Repetition Guard.
- [x] 2.4 Persist and reset the remembered last-started focus according to `start now` and local day-boundary rules.

## 3. Ritual Flow And Focus Session States

- [x] 3.1 Build the Entry Ritual screen flow that presents exactly one `Next Focus` with `start now` and `later`.
- [x] 3.2 Implement confirmation-exit behavior so abandoning confirmation is treated the same as `later`.
- [x] 3.3 Implement the focused one-card work surface entry path for `start now`.
- [x] 3.4 Implement Daily Focus Lock resume, same-day stability, next-day expiry, and invalidation when the locked card is no longer openable.
- [x] 3.5 Implement immediate Focus Completion Screen behavior when saved progress clears the locked card.
- [x] 3.6 Implement the unlocked No-Focus State with its continue action for visits with no eligible recommendation candidates.

## 4. Verification

- [x] 4.1 Add or update tests for global navigation replacement, ritual unlock behavior, and locked-state recovery.
- [x] 4.2 Add or update tests for recommendation ordering, repetition-guard behavior, unavailable-card skipping, and day-boundary reset rules.
- [x] 4.3 Add or update tests for confirmation actions, lock resume/expiry, completion behavior, no-focus behavior, and locked-card invalidation.
- [x] 4.4 Add or update tests for the dev-only masonry preview route remaining hidden from production navigation.
