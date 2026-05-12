## Context

The current completed-deck state on the home screen mixes two different intents: revisiting a finished assessment and starting a destructive retake. The large deck press can already route a completed deck back into the review flow, while the smaller secondary action changes its label based on archived state even though it still runs the retake/archive path.

This is a small surface-area change, but it affects navigation expectations and trust. The product is positioned as a precise diagnostic tool, so completed-deck actions need to be explicit and behaviorally honest.

## Goals / Non-Goals

**Goals:**
- Make every completed-deck action label match its actual outcome.
- Give users a clearly named non-destructive path back to the current review summary.
- Preserve the existing confirmation gate and archive/reset behavior for retakes.
- Keep the change small, with no new persistence model or archive browser.

**Non-Goals:**
- Building a new screen to browse historical archived results.
- Changing how archived results are stored.
- Reworking the review summary layout itself.

## Decisions

- **Separate review and retake intents**
  - Rationale: The safest fix is not better copy alone, but separate actions for separate outcomes. One action should reopen the current review summary without mutation, and another should start a retake with confirmation.
  - Alternative considered: Keep a single secondary action and only rename it to "Refazer avaliação". Rejected because it still leaves the revisit path implicit and easier to miss.

- **Reuse the existing review flow for completed decks**
  - Rationale: The app already has a review summary surface and a navigation path that can reach it from completed state. Reusing that path keeps the change surgical.
  - Alternative considered: Add a new dedicated completed-deck details screen. Rejected as unnecessary scope.

- **Treat archived-result presence as metadata, not UI mode**
  - Rationale: Whether an archived result exists should not rename a destructive action when the user-facing outcome is still "retake". This removes the misleading "Ver resultado anterior" label without needing archive browsing support.
  - Alternative considered: Turn the secondary action into an archive-view action when archived data exists. Rejected because archive viewing is not part of this change's scope.

## Risks / Trade-offs

- **[Risk]** Adding an explicit review action could increase visual density on completed deck cards.
  - *Mitigation:* Keep the action model compact and consistent with the existing card structure.

- **[Risk]** Users may have learned the current implicit "tap the deck to revisit review" behavior.
  - *Mitigation:* Preserve the primary deck affordance or make the explicit review action visually prominent enough that the new pattern remains easy to learn.
