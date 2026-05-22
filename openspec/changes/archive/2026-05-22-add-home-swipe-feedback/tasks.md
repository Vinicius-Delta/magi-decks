## 1. Feedback Model

- [x] 1.1 Add home-card drag-progress helpers that expose normalized swipe progress and an armed-state threshold.
- [x] 1.2 Define the visual feedback states for idle, dragging, and armed swipe progress.

## 2. Home Screen Integration

- [x] 2.1 Wire the new drag-progress feedback into `GapAssessment/src/screens/HomeScreen.tsx`.
- [x] 2.2 Add the live label or accent near the home card action area without changing tap or swipe activation rules.
- [x] 2.3 Ensure cancelled drags spring back to the resting visual state cleanly.

## 3. Verification

- [x] 3.1 Update homescreen motion tests for the new progress helpers and armed-state behavior.
- [x] 3.2 Add or update screen-flow tests to verify the feedback state does not alter deck entry behavior.
- [x] 3.3 Run the relevant `GapAssessment` tests and confirm no regressions in home deck activation.
