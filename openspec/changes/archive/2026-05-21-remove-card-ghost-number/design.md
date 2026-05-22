## Context

`CardScreen` already has the correct diagnostic flow, response handling, and progress behavior. The remaining issue is purely visual: the unanswered card still shows a large ghosted card number inside the card body, and that treatment now reads as noise rather than useful orientation.

## Goals / Non-Goals

**Goals:**

- Remove the large ghosted card number from the unanswered card.
- Keep the header progress indicator, card order, swipe gestures, answer buttons, and review navigation unchanged.
- Preserve the existing warm paper visual language and the current affirmation/dica copy.

**Non-Goals:**

- Do not redesign the card layout beyond removing the ghost number.
- Do not change storage, routing, or response semantics.
- Do not introduce any new content, labels, or helper text.

## Decisions

- **Remove the in-card number outright.** The ghost number is the only element that conflicts with the current cleaner presentation goal, so we delete it rather than replacing it with another card-position treatment.
- **Leave the rest of the card body intact.** The affirmation and supporting dica already provide the right content hierarchy, and the deck progress remains visible in the header.
- **Update the spec and critical-path test together.** The visual change should be reflected in the requirement language and in the test that currently asserts the visible number.

## Risks / Trade-offs

- **Losing the in-card number removes a visual orientation cue.** Mitigation: the segmented header progress bar and card order already provide position context.
- **A stale test could keep expecting the removed number.** Mitigation: update the flow test alongside the UI change.

## Migration Plan

1. Remove the ghosted number render and its style from `CardScreen`.
2. Update the deck-assessment requirement to stop mandating the in-card number.
3. Adjust the critical-path test so it no longer expects the visible number.

## Open Questions

None. This change is intentionally narrow.
