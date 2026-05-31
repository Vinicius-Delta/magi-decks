## 1. Dependency And Assets

- [x] 1.1 Install `expo-audio` with Expo's installer and verify dependency compatibility.
- [x] 1.2 Process required first-pass source WAVs into app-ready audio assets with stable canonical cue filenames.
- [x] 1.3 Add processed audio assets to the app asset tree and keep `sound/` as source/auditioning inventory.
- [x] 1.4 Add Tranquility attribution to repository notices or app credits using `docs/audio-attribution.md`.

## 2. Sonic Feedback Foundation

- [x] 2.1 Add a Sonic Feedback cue ID type and cue-to-asset map for required P0/P1 cues plus reserved P2 cues.
- [x] 2.2 Add AsyncStorage-backed Sonic Feedback preference storage with default-enabled behavior.
- [x] 2.3 Add a Sonic Feedback provider or hook that loads, exposes, and updates the persisted preference.
- [x] 2.4 Add a centralized non-blocking playback utility that gates playback by preference and ignores playback failures.
- [x] 2.5 Configure audio mode for short UI feedback without background playback, recording, or media-control behavior.

## 3. Required Cue Wiring

- [x] 3.1 Wire `deck-start` after committed deck open or resume from Home.
- [x] 3.2 Wire `answer-confirm`, `answer-flag`, and `deck-complete` after committed Card response persistence.
- [x] 3.3 Wire onboarding reuse cues: `answer-confirm` for step advance, `undo-reverse` for step back, and `deck-start` for onboarding completion into Home.
- [x] 3.4 Wire `paper-unfold` once per Review screen entry when the first review item expands.
- [x] 3.5 Wire `undo-reverse` after successful answer undo.
- [x] 3.6 Wire `sound-on` after Sonic Feedback is enabled and keep disabling silent.
- [x] 3.7 Wire `switch-tick` after locale persistence succeeds.
- [x] 3.8 Wire `ritual-reveal` after Entry Ritual reveal commits.
- [x] 3.9 Wire `focus-complete` when the Focus Completion outcome appears.

## 4. Optional Cue Reservation

- [x] 4.1 Include `shortcut-confirm` in the cue map as P2 reserved but do not require it for first-pass completion.
- [x] 4.2 Include `review-landing` in the cue map as P2 reserved but do not require it for first-pass completion.
- [x] 4.3 Ensure P2 cue absence does not fail first-pass tests or acceptance checks.

## 5. Tests And Verification

- [x] 5.1 Add unit tests for Sonic Feedback preference storage default, persistence, enable, and disable behavior.
- [x] 5.2 Add playback utility tests that verify disabled preference, failed playback, and missing/failed state commits do not block app flow.
- [x] 5.3 Add Home tests for the visible Sonic Feedback toggle, silent disable, enabling `sound-on`, `deck-start`, and `switch-tick`.
- [x] 5.4 Add Card tests for `answer-confirm`, `answer-flag`, `deck-complete`, and no playback on cancelled gestures.
- [x] 5.5 Add Onboarding, Review, and Entry Ritual tests for their required Sonic Feedback triggers.
- [x] 5.6 Run `npm run typecheck` in `GapAssessment`.
- [x] 5.7 Run targeted Jest suites for changed screens/storage/utilities.
- [x] 5.8 Run `npm run test:critical` in `GapAssessment`.
