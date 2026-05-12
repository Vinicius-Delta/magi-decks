## Context

Gap Assessment is a mobile-first diagnostic tool with a warm paper and ink visual system. The current home screen already lists the two decks and tracks saved progress, but completed deck cards also expose retake controls directly on the deck-selection surface. The new wireframe direction keeps home focused on choosing or resuming a diagnostic deck, then moves destructive reset behavior to ReviewScreen.

## Goals / Non-Goals

**Goals:**

- Make the home screen match the wireframe concept: calmer header copy, large numbered deck cards, subtle stacked-paper depth, and one clear action per deck.
- Preserve existing deck data, navigation params, local storage, metrics, and completion semantics.
- Keep Work Sans as the only font family and stay inside the existing warm paper/ink palette.
- Move retake to ReviewScreen as a confirmation-gated secondary action.
- Update critical-path tests around home progress labels, review access, and retake location.

**Non-Goals:**

- Do not change the deck schemas, card counts, response model, or navigation route types.
- Do not introduce a new display font, external dependency, or app-wide visual refresh.
- Do not make the wireframe pixel-exact; treat it as conceptual direction.

## Decisions

- **Use real deck totals instead of wireframe totals.** Curriculo remains a 12-card deck and Portfolio remains a 10-card deck. The wireframe's `10/10` examples are visual placeholders, while the product contract depends on actual deck data.
- **Represent home state through one action label.** The card action label is `Começar` when no answers exist, `Continuar` when partially answered, and `Ver resumo` when completed. This keeps home direct and avoids presenting retake beside deck selection.
- **Move retake to ReviewScreen.** Review is where the completed result is already visible, so `Refazer avaliação` belongs there as a bottom secondary action with the existing destructive confirmation prompt and archive/reset behavior.
- **Build the stack effect with native views.** Use 2-3 offset background layers, light borders, and restrained tinted surfaces. Avoid heavy shadows, decorative glass, or a new graphics dependency.
- **Keep tokens minimal.** Add a shared token only if the home ordinal size or stack spacing is reused cleanly. Otherwise keep layout constants local to HomeScreen to avoid speculative design-system expansion.

## Risks / Trade-offs

- **Retake is less discoverable from Home** -> Mitigate by placing `Refazer avaliação` visibly at the bottom of ReviewScreen and keeping the confirmation copy explicit.
- **Large ordinals can crowd small devices** -> Mitigate with fixed card structure, a bounded ordinal column, and responsive text sizes from existing tokens rather than viewport-scaled type.
- **Stacked layers can look decorative instead of functional** -> Mitigate by keeping layers subtle and tied to the diagnostic deck metaphor, not as free-floating decoration.
- **Tests may depend on old home labels** -> Mitigate by updating critical-path queries to the new public labels and preserving accessibility labels for start, continue, review, and retake actions.

## Migration Plan

Implement HomeScreen first, then ReviewScreen retake, then update tests. No persisted data migration is required because archive/reset behavior keeps using existing storage functions. If the redesign needs rollback, restoring the previous HomeScreen and ReviewScreen action placement is sufficient because no schema changes are introduced.

## Open Questions

None. The plan assumes the wireframe is conceptual, Work Sans remains the only font family, and ReviewScreen owns retake.
