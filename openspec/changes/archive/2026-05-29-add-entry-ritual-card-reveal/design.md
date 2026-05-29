## Context

The accepted Entry Ritual design computes a `Next Focus` when the ritual screen loads, presents that recommendation directly, and uses `start now` as the only commitment boundary. The revised product direction changes the rhythm of the flow: the ritual should open on a facedown card, compute the daily focus only when the user taps to reveal it, and let the user either leave for later or complete the focus directly from the ritual with an explicit celebration.

This is a cross-cutting design change because it affects the snapshot timing in ritual data resolution, the moment when same-day ritual state is persisted, the screen states rendered by the ritual route, and the completion path that currently assumes progress changed outside the ritual itself.

## Goals / Non-Goals

**Goals:**
- Introduce a pre-reveal ritual state that shows no computed focus yet.
- Move daily focus computation and same-day lock creation to the reveal gesture.
- Preserve the current deterministic recommendation rules once reveal happens.
- Support `later` after reveal as a same-day pause that resumes the same revealed focus.
- Support `completed` after reveal as a direct saved-progress write followed by a congratulation animation.

**Non-Goals:**
- Adding true card choice, randomness, or multiple reveal candidates.
- Changing the unlock threshold or candidate eligibility rules.
- Adding explanation text for why a focus was chosen.
- Defining the final visual art direction of the congratulation animation.

## Decisions

### Keep the pre-reveal state ephemeral and compute only on reveal
The ritual route should enter a neutral pre-reveal state after unlock whenever no same-day ritual focus is already active. The system should not compute or persist a `Next Focus` until the user taps the facedown card.

Alternatives considered:
- Compute the focus on screen load and hide it until reveal. Rejected because the product decision explicitly ties computation to the reveal gesture.
- Persist a precomputed focus before reveal. Rejected because it creates hidden state the user has not committed to.

### Treat reveal as the commitment boundary for the local day
The reveal gesture should both compute the focus and create the same-day ritual lock. From that point onward, reopening the ritual the same day should resume the same revealed focus rather than returning to the facedown state.

Alternatives considered:
- Keep commitment on a later explicit button. Rejected because `start now` is being removed from the ritual.
- Let reveal stay non-committal and preserve nothing until `completed`. Rejected because it would make `later` and same-day resume semantics ambiguous.

### Preserve `later` semantics differently before and after reveal
Leaving before reveal should behave like the old discard path: no lock, no preserved focus, and recomputation on next visit. Choosing `later` after reveal should leave the ritual while preserving the same revealed focus for the rest of the local day.

Alternatives considered:
- Always discard on `later`, even after reveal. Rejected because the reveal now establishes the day’s focus.
- Always preserve on any exit, including pre-reveal. Rejected because it would contradict the “compute on reveal” rule.

### Reuse the deterministic selection algorithm at reveal time
The reveal action should resolve exactly one focus using the existing deterministic ordering, visibility filtering, openable-card filtering, and repetition guard. Only the timing changes; the selection rule itself does not.

Alternatives considered:
- Randomize the revealed focus to feel more like a ritual. Rejected because it weakens trust and testability.
- Introduce a separate reveal-only ordering rule. Rejected because it would fork the recommendation model unnecessarily.

### Complete directly from the ritual by writing saved progress first, then showing celebration
The `completed` action should write `ja-fiz` directly to local saved progress for the revealed card, clear the active ritual focus through the existing completion rule, and then show a dedicated congratulation animation before the user returns to the normal deck catalog.

Alternatives considered:
- Navigate to the card screen and require completion there. Rejected because the product explicitly wants direct completion inside the ritual.
- Mark the focus complete without writing saved progress. Rejected because it would desynchronize the ritual from the source-of-truth deck state.

## Risks / Trade-offs

- [Reveal-time computation can make the ritual state model more complex] → Mitigation: keep pre-reveal state route-local and persist only revealed-focus state.
- [The same-day lock semantics are stricter than before because reveal now commits the day] → Mitigation: make `later` available only after reveal and define pre-reveal exit as non-committal.
- [Direct completion inside the ritual could bypass card-surface feedback users are used to] → Mitigation: require an explicit congratulation animation so completion still feels acknowledged.
- [An eligible focus could disappear between pre-reveal load and reveal tap] → Mitigation: resolve eligibility from latest saved progress at reveal time and fall back to the existing no-focus outcome if no candidate remains.

## Migration Plan

1. Update the `entry-ritual` spec to replace direct recommendation and `start now` confirmation with a pre-reveal ritual step and reveal-time computation.
2. Update the ritual state model so pre-reveal is transient and same-day focus persistence begins only after reveal.
3. Add ritual completion behavior that writes `ja-fiz` directly and transitions into a congratulation animation.
4. Update screen and resolver tests to cover pre-reveal exit, same-day resume after `later`, direct completion, and reveal-time no-focus fallback.

Rollback strategy: restore the prior direct-recommendation flow with `start now` / `later`, and move daily lock creation back to explicit confirmation if reveal-time persistence proves confusing or unstable.

## Open Questions

- Should the congratulation animation reuse the existing completion surface after the motion finishes, or replace it entirely with a new one-shot celebration state?
