## 1. HomeScreen sparkle treatment

- [x] 1.1 Add a completed-counter sparkle helper and shared animation progress to `GapAssessment/src/screens/HomeScreen.tsx`.
- [x] 1.2 Update the hero deck counter pill to render the sparkle immediately to the right of the `answered/total` text only when the deck is completed.
- [x] 1.3 Update the overflow deck counter pill to render the same sparkle treatment only when the deck is completed.
- [x] 1.4 Add or adjust counter-pill styles so the sparkle remains compact and aligned without changing existing card actions or copy.

## 2. Motion and accessibility

- [x] 2.1 Gate the sparkle animation with `useReducedMotionPreference` so completed counters show a static sparkle when reduced motion is enabled.
- [x] 2.2 Ensure incomplete counters and existing HomeScreen interaction semantics remain unchanged.

## 3. Verification

- [x] 3.1 Add a HomeScreen test covering a completed hero deck counter sparkle and an incomplete deck without sparkle.
- [x] 3.2 Add a HomeScreen test covering a completed overflow deck counter sparkle.
- [x] 3.3 Add a reduced-motion HomeScreen test verifying the completed sparkle still renders without depending on looping animation behavior.
