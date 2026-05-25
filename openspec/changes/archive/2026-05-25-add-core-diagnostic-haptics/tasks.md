## 1. Haptic scope and trigger mapping

- [x] 1.1 Confirm the four P0 cue moments and their exact trigger points in `HomeScreen` and `CardScreen`
- [x] 1.2 Choose restrained Expo haptic styles for `deck-start`, `answer-confirm`, `answer-flag`, and `deck-complete`

## 2. Native core-loop implementation

- [x] 2.1 Add a small native-only haptics helper around `expo-haptics` with silent failure behavior
- [x] 2.2 Trigger `deck-start` when deck entry or resume is committed from the Home flow
- [x] 2.3 Trigger `answer-confirm` and `answer-flag` only after answer persistence succeeds in `CardScreen`
- [x] 2.4 Trigger `deck-complete` once when the final answer commit completes and the app transitions to Review

## 3. Verification

- [x] 3.1 Verify haptics do not fire on web, drag progress, cancelled swipes, hover, scroll, or decorative animation
- [x] 3.2 Add or update tests that cover native committed triggers and silent non-trigger cases
