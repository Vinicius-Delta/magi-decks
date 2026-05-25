## Why

The native diagnostic loop currently relies on visual transitions alone, even though the product already defines committed-transition feedback rules and the app already includes `expo-haptics`. On mobile, that makes deck entry, answer commits, and deck completion feel flatter than they need to.

Adding soft haptic feedback to the core loop makes the assessment feel more intentional without changing copy, scoring, navigation structure, or introducing game-like reward behavior.

## What Changes

- Add native-only haptic feedback for committed core diagnostic transitions: deck start or resume, confirm answer, flag answer, and final deck completion.
- Mirror the existing Sonic Feedback boundary so haptics fire only on committed state changes, never during drag progress, hover, scroll, or decorative motion.
- Keep web behavior silent and leave reduced-motion behavior unchanged in this pass.

## Capabilities

### New Capabilities

### Modified Capabilities

- `deck-assessment`: Native deck entry and card-answer transitions gain soft committed haptic feedback that mirrors the existing diagnostic feedback semantics.

## Impact

- Affected code: `GapAssessment/src/screens/HomeScreen.tsx`, `GapAssessment/src/screens/CardScreen.tsx`
- Possible shared helper: a small native haptics utility around `expo-haptics`
- Affected verification: Home and Card interaction tests covering committed deck entry, answer commit, completion, and non-trigger cases
