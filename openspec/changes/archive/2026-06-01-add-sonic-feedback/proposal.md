## Why

Gap Assessment already uses restrained visual and haptic feedback for committed diagnostic transitions, but web and cross-platform sessions remain silent. Sonic Feedback adds quiet, tactile audio cues so deck entry, card responses, review, settings, and Entry Ritual commitments feel intentional without turning the product into a game-like reward loop.

## What Changes

- Add Sonic Feedback as an enabled-by-default preference controlled by a visible Home submenu toggle.
- Play short audio cues only after committed state changes, never during drag, hover, scroll, press-down, cancelled gestures, or decorative animation.
- Use neutral diagnostic semantics for Card responses: `answer-confirm` for evidence already present and `answer-flag` for evidence needing review.
- Reuse Assessment Deck cues for onboarding instead of introducing onboarding-only audio.
- Include first-pass cues for deck entry, card responses, deck completion, review expansion, undo, sound enabling, language changes, Entry Ritual reveal, and Focus Completion.
- Reserve optional later cues for web/PWA install shortcut confirmation and Review landing.
- Add a runtime audio dependency and processed app-ready audio assets derived from the selected Tranquility source files.
- Preserve CC BY 4.0 attribution for the Tranquility sound pack by Helton Yan.

## Capabilities

### New Capabilities

- `sonic-feedback`: Cross-platform audio feedback for committed diagnostic, review, settings, onboarding, and Entry Ritual transitions, gated by a persistent user preference.

### Modified Capabilities

- None.

## Impact

- Affects the Expo app under `GapAssessment/`, including deck assessment, onboarding, review, Entry Ritual, Home submenu/settings, locale switching, and web/PWA shortcut flows.
- Adds an Expo-compatible audio playback dependency selected during implementation.
- Adds processed app audio assets based on the selected source files in `sound/`.
- Adds or updates tests for preference persistence, cue gating, committed-state-only playback, required first-pass cue triggers, and optional P2 cue behavior.
- Uses `docs/sonic-feedback-handoff.md` and `docs/audio-attribution.md` as the product and attribution source of truth.
