## 1. Resting-tilt math

- [x] 1.1 Add `HOME_DECK_REST_TILT_MAX_DEG` and `getHomeDeckRestTiltDeg` to `homeScreenMotion.ts`
- [x] 1.2 Add unit tests for untouched, partial, fully confirmed, flagged-completed, overflow index parity, and zero-total guard cases

## 2. Home progress derivation

- [x] 2.1 Extend `deckProgress` summaries with `unansweredCount`, `precisoMelhorarCount`, and `pendingCount`
- [x] 2.2 Expose each deck's absolute catalog index to hero and overflow render paths

## 3. Hero deck motion

- [x] 3.1 Remove static resting `rotate` values from `HOME_CARD_VARIANTS.shell`
- [x] 3.2 Drive hero resting tilt from computed progress via shared values and animated wrapper styles
- [x] 3.3 Make hero enter animations settle to the current resting tilt instead of `0°`
- [x] 3.4 Animate resting-tilt updates on Home focus reload with spring in normal motion and snap with reduced motion

## 4. Overflow deck motion

- [x] 4.1 Apply the same resting-tilt transform to overflow `DeckSummaryCard` items using absolute catalog index

## 5. Verification

- [x] 5.1 Add or update `HomeScreen` tests for resting tilt at 0%, partial, and 100% `ja-fiz` states
- [x] 5.2 Run `npm run typecheck` and targeted Home motion/Home screen tests from `GapAssessment/`
