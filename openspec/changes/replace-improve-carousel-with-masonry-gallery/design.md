## Context

`add-improvement-collection` established Improve as a top-level destination that aggregates flagged Cards from latest local progress. This follow-up change does not alter that existing proposal. Instead, it defines a separate direction for the eventual user-facing Improve experience: a masonry-style overview with bottom-sheet detail, while retaining the legacy carousel as a development-only preview on web.

The product rules from the earlier Improve work still matter here: flagged Cards come from visible First-Class Decks, saved answers are matched by Card ID, and ordering remains Deck Catalog order plus original Card order within each deck. The change is primarily about presentation and entry behavior, not about redefining what counts as an improvement item.

## Goals / Non-Goals

**Goals:**

- Keep `Melhorar` / `Improve` as the existing top-level destination label.
- Replace the production carousel interaction with a browse-first masonry overview of flagged Cards.
- Preserve the existing collection-building rules and deck-derived accent language.
- Move full card reading into a read-only bottom sheet.
- Gate Improve until at least one saved answer exists, with a direct explanatory toast.
- Preserve the legacy carousel for developer comparison behind a web-only dev route.

**Non-Goals:**

- Do not change how Cards become flagged or confirmed.
- Do not introduce source-deck jump actions, edit-in-place controls, or task-management behavior.
- Do not reorder the collection by severity, timestamp, or deck grouping chrome.
- Do not expose the legacy carousel through production navigation.
- Do not modify the existing `add-improvement-collection` change artifacts.

## Decisions

- Keep the current Improve collection data contract and only swap the presentation layer. This avoids introducing a second interpretation of “flagged for improvement” and lets the new screen reuse the same latest-progress, Card-ID, and deck-order rules.
- Gate Improve on “at least one saved answer” rather than “deck opened once.” The collection depends on saved progress, so the gate should unlock on the same persistence boundary the feature reads from.
- Keep Improve visible in navigation even while gated. This preserves the top-level information architecture and avoids making the destination appear/disappear based on incomplete user progress.
- When Improve is tapped while gated, keep the user on the current screen and show a direct toast instruction. This keeps navigation state honest and explains the unlock rule without routing to a dead-end screen.
- Use a continuous masonry wall without visible deck sections. Ordering still follows deck order internally, but the absence of section headers preserves the lighter “scan by title” behavior the product wants.
- Keep masonry tiles compact: only `affirmacao` plus a top deck-color strip. The tile is for scanning; the bottom sheet is where full content and source identification live.
- Move Source Deck Title, `affirmacao`, `dica`, and `passos` into a read-only bottom sheet. This keeps the overview light while still preserving card provenance and the existing full-content review value.
- Collapse the previous unstarted-vs-clear split into a single empty state inside unlocked Improve. Before any saved answer exists, the user never enters the screen; after unlock, an empty Improve means no currently flagged Cards.
- Keep the legacy carousel reachable only through `/dev/improve-carousel` on web dev builds. A URL suffix is enough for developer comparison and avoids introducing a cross-platform debug surface just for the retired production layout.

## Risks / Trade-offs

- Access gating could make Improve feel unavailable or confusing → Use a direct toast that explains the exact unlock action.
- Masonry could make deck provenance too implicit → Carry deck identity through the top accent strip and show the Source Deck Title clearly in the bottom sheet.
- Removing visible deck sections could weaken the sense of order → Preserve deterministic item ordering in the underlying list and verify it through tests.
- A new bottom-sheet interaction could add implementation complexity on web and mobile → Keep the sheet read-only and single-card, without in-sheet navigation.
- A dev-only preview route could drift away from the production code path → Limit it to legacy carousel comparison and keep it hidden from product navigation.
