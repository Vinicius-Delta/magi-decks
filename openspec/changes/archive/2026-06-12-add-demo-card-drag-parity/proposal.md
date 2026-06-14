## Why

DemoWeb currently matches the main app Card Screen visually, but Card answers are click-only. The production Card Screen supports direct card dragging with threshold, tint, label, spring-back, and exit animations, so the public demo still feels less tactile than MAGI Decks itself.

## What Changes

- Add pointer drag interaction to DemoWeb Cards during the Demo Deck phase.
- Match the production Card Screen's web behavior: horizontal drag, grab/grabbing cursor, 30% width commit threshold, below-threshold return animation, right drag as already done, and left drag as flagged-for-improvement.
- Add drag-time semantic feedback: success/warning surface interpolation and directional swipe labels.
- Reuse the existing DemoWeb answer flow so drag and button answers produce the same session-only state, sorting path, Review Summary behavior, Demo Focus Lens Reveal, and Sonic Feedback rules.
- Preserve reduced-motion behavior by keeping content usable without decorative drag/exit animation.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `demo-web-experience`: tighten Card interaction and animation parity so DemoWeb Cards support the same drag behavior expected from the full app Card Screen.

## Impact

- Affected app area: `DemoWeb/`.
- Likely files: `DemoWeb/src/components/DemoExperience.tsx`, `DemoWeb/src/app/globals.css`, and optionally `DemoWeb/src/components/PaperStack.tsx` if the drag surface needs a small prop or class hook.
- Reference behavior: `GapAssessment/src/screens/CardScreen.tsx` drag, threshold, tint, swipe labels, response wave, and reduced-motion handling.
- No changes to production `GapAssessment/` runtime behavior, production Assessment Deck content, generated deck modules, storage, navigation, or Sonic Feedback cue policy.
- No new persistence, backend, analytics, or drag dependency is expected.
