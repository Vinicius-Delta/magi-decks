## Context

`ReviewScreen` currently handles `Refazer avaliação` by calling `Alert.alert(...)` and running the existing archive/reset flow only from the alert's confirm callback. The storage layer already behaves as expected: `archiveResult(...)` archives the completed result and resets the active deck state. The bug is therefore concentrated in the review-screen confirmation surface rather than in persistence or navigation.

The app supports both native and web execution. A confirmation mechanism that depends entirely on a native alert is a weak point because the destructive action becomes invisible when that alert is not presented consistently.

## Goals / Non-Goals

**Goals:**

- Make the retake confirmation visible and reliable on the review screen across supported platforms.
- Keep the destructive behavior unchanged after confirmation.
- Keep cancel behavior unchanged and non-destructive.
- Limit the fix to `ReviewScreen` UI behavior and related tests.

**Non-Goals:**

- Do not change `deckStorage`, route types, or deck data models.
- Do not introduce a shared modal system or a new dependency.
- Do not redesign the review screen beyond the minimum confirmation UI needed for this fix.

## Decisions

- **Use in-screen confirmation owned by `ReviewScreen`.**
  - Rationale: The failure point is the confirmation presentation. A local confirmation block removes the cross-platform uncertainty of `Alert.alert(...)` while keeping the change surgical.
  - Alternative considered: keep `Alert.alert(...)` and add platform branches. Rejected because it still leaves multiple confirmation paths and preserves the most fragile dependency.

- **Keep the archive/reset contract unchanged.**
  - Rationale: `archiveResult(deckId, flaggedCards)` already archives the current result and resets the deck state, and existing storage tests cover that behavior.
  - Alternative considered: split archiving and reset into separate calls. Rejected because it would widen the change and duplicate already-correct storage behavior.

- **Render confirmation by replacing the retake action region in place.**
  - Rationale: The confirmation should feel like a temporary destructive state of the existing review action zone, not like a new review-content card appended to the document. This keeps the review readable while making the destructive choice explicit.
  - The idle state shows a single secondary `Refazer avaliacao` action.
  - After activation, that same bottom action region swaps to a compact confirmation layout with:
    - title: `Refazer avaliacao?`
    - support copy: `Isso arquiva o resultado anterior e reinicia este deck.`
    - actions: `Cancelar` and destructive `Refazer`
  - While submitting, both actions stay visible but disabled, and the confirm label changes to `Refazendo...`.
  - If the archive/reset action fails, the inline error remains inside this same confirmation region.
  - Alternative considered: append a separate confirmation card below the review content. Rejected because it makes the confirmation read like another document block instead of a temporary action state.
  - Alternative considered: navigate to a separate confirmation screen. Rejected because it adds route complexity for a single localized action.

## Risks / Trade-offs

- **[Risk]** Inline confirmation adds visual density to the review screen.
  - **Mitigation:** Keep the confirmation compact, secondary in emphasis, and only render it after the user explicitly activates retake.

- **[Risk]** Existing tests are coupled to `Alert.alert(...)`.
  - **Mitigation:** Update the critical-path tests to assert the visible confirmation UI and the same post-confirmation storage outcomes.

- **[Risk]** Users may trigger retake accidentally if the confirmation reads as part of the normal review content.
  - **Mitigation:** Use explicit copy that states the previous result will be archived and the deck restarted, plus separate `Cancelar` and destructive `Refazer` actions.
