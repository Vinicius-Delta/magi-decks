## Context

`add-improvement-collection` established Improve as a top-level destination that aggregates flagged Cards from latest local progress. This follow-up change still does not alter that collection rule. What changes is the presentation decision: Improve should stop being a separate masonry browsing pattern and instead become a cross-deck copy of the Review screen interaction model, while the masonry version remains available only as a web development preview.

The product rules from the earlier Improve work still matter here: flagged Cards come from visible First-Class Decks, saved answers are matched by Card ID, and ordering remains Deck Catalog order plus original Card order within each deck. The change is primarily about reusing the Review reading pattern across aggregated content, not about redefining what counts as an improvement item.

## Goals / Non-Goals

**Goals:**

- Keep `Melhorar` / `Improve` as the existing top-level destination label.
- Replace the production Improve masonry interaction with the Review screen's stacked expandable card pattern.
- Preserve the existing collection-building rules while making cross-deck provenance clear.
- Keep Improve read-only while showing full card content inline.
- Gate Improve until at least one saved answer exists, with a direct explanatory toast.
- Preserve the legacy masonry tile implementation for developer comparison behind a web-only dev route.

**Non-Goals:**

- Do not change how Cards become flagged or confirmed.
- Do not introduce source-deck jump actions, edit-in-place controls, retake controls, or task-management behavior.
- Do not reorder the collection by severity, timestamp, or manual grouping.
- Do not expose the legacy masonry preview through production navigation.
- Do not modify the existing `add-improvement-collection` change artifacts.

## Decisions

- Keep the current Improve collection data contract and only swap the presentation layer. This avoids introducing a second interpretation of “flagged for improvement” and lets the new screen reuse the same latest-progress, Card-ID, and deck-order rules.
- Gate Improve on “at least one saved answer” rather than “deck opened once.” The collection depends on saved progress, so the gate should unlock on the same persistence boundary the feature reads from.
- Keep Improve visible in navigation even while gated. This preserves the top-level information architecture and avoids making the destination appear/disappear based on incomplete user progress.
- When Improve is tapped while gated, keep the user on the current screen and show a direct toast instruction. This keeps navigation state honest and explains the unlock rule without routing to a dead-end screen.
- Reuse the Review screen interaction pattern for Improve rather than maintaining a second production reading model. The Improve list should behave like Review's stacked, expandable, inline-detail cards.
- Keep Improve read-only even though it copies Review's visual structure. The Improve version should omit Review-only completion affordances such as retake confirmation, completed-deck visuals, and any deck-specific footer actions.
- Show the Source Deck Title on each Improve item because Improve aggregates Cards across decks. This is the one meaningful adaptation from a literal Review clone and prevents cross-deck items from losing provenance.
- Keep the same deterministic ordering already defined by the collection contract. Review-style presentation does not change the underlying sequence.
- Collapse the previous unstarted-vs-clear split into a single empty state inside unlocked Improve. Before any saved answer exists, the user never enters the screen; after unlock, an empty Improve means no currently flagged Cards.
- Keep the legacy masonry implementation reachable only through `/dev/masonry-tile` on web dev builds. A URL suffix is enough for developer comparison and avoids introducing a cross-platform debug surface just for the retired production layout.

## Risks / Trade-offs

- Access gating could make Improve feel unavailable or confusing → Use a direct toast that explains the exact unlock action.
- A cross-deck Review copy could blur the difference between Improve and a per-deck Review screen → Keep the Improve header distinct and show Source Deck Title on every item.
- Reusing Review interaction code could increase coupling between two screens → Prefer extracting or composing shared presentational pieces instead of duplicating deck-specific workflow logic.
- Preserving deck order in a multi-deck Review surface could feel less “browseable” than masonry → Keep ordering deterministic because the content source rules matter more than visual shuffling.
- A dev-only preview route could drift away from the production code path → Limit it to legacy masonry comparison and keep it hidden from product navigation.
