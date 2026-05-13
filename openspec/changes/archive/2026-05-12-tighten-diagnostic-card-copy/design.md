## Context

The current assessment flow already works: decks open the next unanswered card, answers are persisted, and swipe or button input advances the deck. The gap is in the wording of the card surface. Shared labels such as `DICA`, `PASSOS`, and `Já fiz` frame the experience more like a coaching checklist than a finite diagnostic pass, and the current portfolio process card uses a longer explanatory structure than the product now wants.

This change stays inside the existing card architecture. It updates the shared `CardScreen` labels and the portfolio process card content while preserving navigation, persistence, animations, and review flow.

## Goals / Non-Goals

**Goals:**

- Make the visible card hierarchy faster to scan and more diagnostic.
- Keep the existing deck interaction model, response persistence, and swipe directions unchanged.
- Rewrite the current portfolio process card to emphasize evidence of process instead of a longer teaching flow.
- Update public-text tests that assert the card surface.

**Non-Goals:**

- Do not change deck order, card counts, route structure, or completion behavior.
- Do not rename stored response values or introduce a data migration.
- Do not rewrite the rest of the portfolio or currículo card corpus in this change.
- Do not alter the review screen copy unless test coupling makes a small text expectation update necessary.

## Decisions

- **Keep stored response identifiers unchanged.** The visible button labels will change to `Precisa melhorar` and `Está claro`, but the saved response values remain the current internal enums. This avoids storage migration risk and keeps review logic stable.
- **Treat section and action labels as shared `CardScreen` chrome.** `O QUE OBSERVAR`, `EVIDÊNCIAS`, `Precisa melhorar`, and `Está claro` should be rendered by the screen component so every card inherits the same diagnostic framing automatically.
- **Keep evidence cues in the existing `passos` structure.** The new `EVIDÊNCIAS` section can continue using the current array-plus-numbered-row rendering. This preserves layout, animation, and review expansion behavior while changing only the displayed language and card content.
- **Limit content rewrite scope to the targeted portfolio process card.** The user supplied exact replacement copy for that card, so this phase updates that data entry only instead of inferring rewrites for the rest of the deck corpus.

## Risks / Trade-offs

- **Visible labels diverge from internal response keys** -> Mitigation: keep accessibility labels and saved values intentionally mapped so behavior remains stable and tests can cover the public wording.
- **Only one card gets a full copy rewrite in this phase** -> Mitigation: keep the shared diagnostic chrome generic so the same pattern can be applied to more cards later without revisiting the component structure.
- **Review content still reuses the underlying evidence array** -> Mitigation: this is acceptable because the new evidence cues are still meaningful when expanded in review, even without changing the review screen section names in this proposal.

## Migration Plan

No persisted-data migration is required. Rollout is a content and label update inside existing screens and deck data. If rollback is needed, restoring the previous `CardScreen` labels and the original portfolio card entry is sufficient.

## Open Questions

None. This design assumes the follow-up scope is the shared card surface plus the specifically identified portfolio process card.
