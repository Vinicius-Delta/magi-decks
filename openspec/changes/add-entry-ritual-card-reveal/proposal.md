## Why

The accepted Entry Ritual contract still reveals the next focus immediately and depends on a `start now` / `later` confirmation step. The product direction has now shifted toward a more ritualized reveal: the user should see a facedown card first, compute the daily focus only when they tap to reveal it, and finish that focus directly from the ritual.

## What Changes

- Replace the direct Next Focus presentation with a pre-reveal ritual state that shows one facedown card before any daily focus is computed.
- Compute the daily focus only when the user taps to reveal the card, then show the revealed focus card inside the ritual.
- Remove the `start now` action from the ritual flow.
- Redefine `later` so leaving before reveal behaves like the old discard path, while leaving after reveal preserves the same revealed focus for the rest of the local day.
- Add a `completed` action on the revealed focus card that writes `ja-fiz` directly to saved progress and triggers a congratulation animation.
- Replace the prior completion expectation of "progress changed elsewhere" with a ritual-driven completion path that still ends in the same celebration outcome.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `entry-ritual`: Change the ritual from direct recommendation plus `start now` / `later` confirmation into a reveal-first flow with tap-to-compute, same-day revealed-focus resume, and in-ritual `completed` persistence.

## Impact

- Affected specs: `entry-ritual`.
- Affected product code: Entry Ritual screen state flow, daily focus persistence timing, ritual completion handling, and celebratory animation behavior.
- Affected tests: ritual state-resolution tests, ritual screen interaction tests, and same-day resume/completion coverage.
