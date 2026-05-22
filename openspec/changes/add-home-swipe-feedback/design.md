## Context

The home screen already supports right-swipe activation for deck cards. The remaining gap is discoverability and confidence: the user can move the card, but the interaction does not communicate progress while the finger is down. The card screen and onboarding flow already use explicit swipe labels and threshold-driven visual changes, so the home screen can borrow that language without changing navigation rules.

## Goals / Non-Goals

**Goals:**

- Add visible feedback while a home card is being dragged.
- Make drag progress legible enough that users can tell when the swipe is close to committing.
- Keep the existing tap and right-swipe outcomes unchanged.
- Reuse the current home-card motion system instead of introducing a separate gesture model.

**Non-Goals:**

- Do not add new actions or left-swipe behavior.
- Do not redesign the home cards beyond the feedback needed for swipe affordance.
- Do not change deck-entry logic, storage, metrics, or review behavior.

## Decisions

- **Use a small live label or accent instead of a full overlay.**
  A compact cue near the card's existing arrow area keeps the feedback readable without covering the card content. A full-screen or full-card overlay would add visual noise and make the home screen feel busier than the rest of the app.

- **Drive feedback from swipe progress, not a separate gesture state machine.**
  The visual feedback should be derived from the same drag translation and threshold values that already control activation. That keeps the cue synchronized with the actual swipe commit point and avoids duplicated logic.

- **Reserve the strongest visual change for the armed state.**
  The card should get more vivid as it nears activation, but the highest-intensity state should appear only when the swipe is close enough to commit. This makes the threshold feel meaningful and avoids teaching users that every small drag is equally important.

- **Keep the feedback one-directional.**
  Since only right-swipe activates the card, the cue should emphasize rightward motion. A left-side counterpart is unnecessary and would dilute the primary action language.

- **Match the style of existing swipe feedback elsewhere in the app.**
  The onboarding and card screens already use explicit swipe affordances. The home screen should feel related, not identical, by reusing the same threshold-driven feel while keeping its own visual identity.

## Risks / Trade-offs

- **Feedback may compete with the card's content** -> Mitigation: keep the cue compact and anchored near the existing action area.
- **Too much motion could make the home screen feel noisy** -> Mitigation: use subtle progress scaling and reserve the strongest state for near-threshold drags only.
- **Web and native gesture timing can drift slightly** -> Mitigation: derive the visual feedback from the same drag value used for activation, so any platform difference stays self-consistent.
- **The label copy could feel too instructional** -> Mitigation: keep the text short and action-oriented, or rely on accent-only feedback if the label proves too busy.
