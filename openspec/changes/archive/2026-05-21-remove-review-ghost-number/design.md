## Context

The review screen already uses item labels, the first-card priority pill, and the stacked-card layout to orient the user. The extra large ghosted number inside each review card is redundant visual weight, and its removal should not affect order, expansion, or guidance content.

## Goals / Non-Goals

**Goals:**

- Remove the in-card ghosted item number from review cards.
- Keep the stacked review layout, expand/collapse behavior, and priority metadata unchanged.
- Preserve the existing `ITEM 01` / `COMECE POR AQUI` cue on the first flagged card.
- Make the change as small as possible in both code and spec artifacts.

**Non-Goals:**

- Do not change review ordering, storage, navigation, or expansion logic.
- Do not redesign the review card or replace the existing metadata cues.
- Do not alter review content, guidance, or the retake flow.

## Decisions

- **Remove the ghost number render and its dedicated style.**
  - Rationale: The number is only decorative now, so the cleanest fix is to delete the element instead of hiding it conditionally.
  - Alternative considered: keep the node and make it visually smaller. Rejected because the request is to remove it.

- **Keep the first-card priority pill unchanged.**
  - Rationale: The `ITEM 01` / `COMECE POR AQUI` cue still serves a useful orientation role and is explicitly called out in the change.
  - Alternative considered: replace it with a different badge. Rejected because that would change behavior beyond the request.

## Risks / Trade-offs

- **[Risk]** The cards may feel slightly less visually anchored without the big number.
  - **Mitigation:** The remaining labels and priority pill still provide sequence context.

- **[Risk]** The spec language could still imply the number exists if not updated in lockstep.
  - **Mitigation:** Update the review-summary delta spec to remove the requirement explicitly.
