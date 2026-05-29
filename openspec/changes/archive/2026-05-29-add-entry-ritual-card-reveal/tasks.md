## 1. Ritual State Model

- [x] 1.1 Refactor Entry Ritual data resolution so unlocked visits enter a pre-reveal state with no computed focus until reveal.
- [x] 1.2 Move Next Focus selection, repetition-memory updates, and same-day Daily Focus Lock creation to the reveal action.
- [x] 1.3 Add direct ritual completion logic that writes `ja-fiz` to saved progress and routes into the completion outcome.

## 2. Ritual Screen Flow

- [x] 2.1 Update the Entry Ritual screen to render the facedown pre-reveal step, the revealed focus state, and the revised `later` / `completed` actions.
- [x] 2.2 Preserve pre-reveal exit as non-committal and same-day post-reveal `later` as resumeable focus state.
- [x] 2.3 Add the new congratulation animation and connect it to ritual completion before returning to the Deck Catalog.

## 3. Verification

- [x] 3.1 Update ritual data tests for reveal-time computation, pre-reveal exit behavior, same-day resume, and direct completion.
- [x] 3.2 Update ritual screen tests for facedown reveal flow, `later` after reveal, `completed`, and completion celebration behavior.
- [x] 3.3 Run the relevant ritual and navigation test coverage to verify the revised contract end to end.
