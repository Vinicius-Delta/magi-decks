## Context

The Home screen already has one helper box pattern above the deck list for the first-run path after onboarding. The new change adds a second helper state for users who have completed every diagnostic deck, with a direct path into the existing `Act` destination (`EntryRitual`).

This change spans Home progress summarization, follow-up-item availability, localized copy, and existing Home-to-EntryRitual navigation. It does not introduce a new route or a new follow-up flow. The main design constraint is that the banner copy must stay truthful: a fully completed diagnosis can still lead either to actionable follow-up work or to an empty/no-focus Act state.

## Goals / Non-Goals

**Goals:**
- Show a completed-diagnosis helper on Home only when all diagnostic decks are complete.
- Reuse the established helper-box visual treatment already used for the first-run Home helper.
- Make the completed-diagnosis helper tappable and navigate directly to `EntryRitual`.
- Keep the helper copy aligned with whether actionable flagged-for-improvement items still exist.

**Non-Goals:**
- Redesign the Home helper pattern or global navigation.
- Introduce a new Act route, modal, or intermediate confirmation step.
- Change Entry Ritual unlock, focus selection, no-focus, or reminder behavior.
- Add counts, badges, or deck-specific completion summaries to the helper.

## Decisions

### Use an all-decks-complete gate on Home
The banner will appear only when Home progress already reports every deck as completed. This keeps the helper tied to the end of the diagnosis phase instead of mixing it into partial-progress states.

Alternative considered:
- Show the helper after the first completed deck.
  Rejected because it muddies the diagnostic flow and competes with unfinished deck work.

### Derive helper tone from the same saved-answer semantics as Act
Home will determine whether the completed diagnosis is actionable by checking whether any saved answer across the loaded deck states is still marked `preciso-melhorar`. If at least one flagged item remains, the helper uses action-forward copy. If none remain, the helper uses a calmer completed-state copy.

This keeps the helper aligned with the same underlying saved-progress truth that drives follow-up availability, without inventing a separate Home-only interpretation of completion.

Alternatives considered:
- Always show “go to Act” copy after full completion.
  Rejected because it can mislead users into expecting actionable work when Act will open into a no-focus state.
- Base the helper only on Entry Ritual unlock state.
  Rejected because unlock history is not the same as current actionable follow-up availability.

### Reuse the existing first-run helper structure with a tappable wrapper
The completed-diagnosis helper will reuse the same placement and visual styling contract as the current first-run helper, but it will be wrapped in a tappable container so the entire helper acts as the call to action.

Alternative considered:
- Add a separate button below the helper text.
  Rejected because it adds extra UI weight to a pattern that is currently lightweight and text-led.

### Reuse the existing Home-to-EntryRitual navigation path
The helper tap will call the same Home navigation path already used by the floating global navigation to open `EntryRitual`. This avoids duplicate route semantics and keeps Act entry behavior consistent.

Alternative considered:
- Navigate through a new dedicated Act shortcut route parameter.
  Rejected because there is no product need for a separate route contract.

## Risks / Trade-offs

- [Home and Act drift on what counts as actionable follow-up] → Keep the banner predicate aligned with the same flagged-answer semantics that produce follow-up items, and cover both actionable and no-action states with tests.
- [Two helper boxes could overlap conceptually] → Keep the completed-diagnosis helper mutually exclusive with the first-run helper by gating it on all decks completed.
- [Users may expect a richer summary from the helper] → Keep this change intentionally narrow; the banner is a directional cue, not a results summary surface.
- [A full-completion state with no flagged items could still feel anticlimactic] → Use dedicated calmer copy instead of an action-forward prompt that sets the wrong expectation.
