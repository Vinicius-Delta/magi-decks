## Context

Gap Assessment already has committed-transition haptics in `src/utils/diagnosticHaptics.ts`, but no audio dependency in `GapAssessment/package.json`. Sonic Feedback should mirror the same semantic cue language while also covering web, settings, review, onboarding reuse, and Entry Ritual moments documented in `docs/sonic-feedback-handoff.md`.

The selected Tranquility source assets live under `sound/` and are 96kHz/32-bit WAVs. They should remain source assets while implementation uses processed app-ready copies. The Tranquility pack requires CC BY 4.0 attribution, documented in `docs/audio-attribution.md`.

## Goals / Non-Goals

**Goals:**

- Add persistent, enabled-by-default Sonic Feedback controlled by a visible Home submenu toggle.
- Centralize audio playback behind one small utility or provider so screens trigger semantic cue IDs instead of managing audio players directly.
- Use `expo-audio` for Expo SDK 54 playback rather than deprecated `expo-av`.
- Process selected source WAVs into app-ready assets while preserving canonical cue names.
- Keep audio optional and non-blocking: playback failures must not interrupt navigation, persistence, or animations.
- Cover required first-pass cues: `deck-start`, `answer-confirm`, `answer-flag`, `deck-complete`, `paper-unfold`, `undo-reverse`, `sound-on`, `switch-tick`, `ritual-reveal`, and `focus-complete`.
- Reserve but do not require P2 cues: `shortcut-confirm` and `review-landing`.

**Non-Goals:**

- No custom onboarding-only sound palette.
- No continuous drag, hover, scroll, press-down, or decorative animation audio.
- No user-facing cue picker, volume slider, or per-cue configuration.
- No background audio behavior, recording, waveform sampling, or lock-screen media controls.
- No implementation requirement for P2 cues in the first pass.

## Decisions

### Use `expo-audio` and a semantic Sonic Feedback wrapper

Install `expo-audio` with Expo's installer and hide it behind a local utility such as `src/utils/sonicFeedback.ts` plus a small provider/hook for preference state. Screens should call `triggerSonicFeedback('answer-confirm')` or equivalent after a state change commits.

Alternatives considered:

- `expo-av`: rejected because Expo SDK 54 deprecates it and recommends `expo-audio` instead.
- Direct per-screen `expo-audio` usage: rejected because it would scatter preference checks, asset mapping, and failure handling.

### Persist the preference independently from reduced motion

Store the Sonic Feedback preference in AsyncStorage with its own key. Default missing preference to enabled. The Home submenu toggle should turn Sonic Feedback off silently and play `sound-on` only after enabling succeeds.

Alternatives considered:

- Reuse reduced-motion preference: rejected because the domain glossary explicitly separates motion sensitivity from Sonic Feedback control.
- Default off: rejected because the product rule says Sonic Feedback is enabled by default.

### Trigger only after committed state changes

Fire cues only after the relevant state transition or persistence operation succeeds. Match the existing haptic boundary: no cue during drag progress, hover, scroll, press-down, cancelled gestures, or decorative entrance animation. Prefer one cue per committed action.

Alternatives considered:

- Fire on gesture threshold crossing before state persistence: rejected because failed or cancelled commits would still make sound.
- Stack multiple cues during a route transition: rejected because the handoff requires one cue per committed action.

### Process source assets before app integration

Keep `sound/` as source/auditioning inventory. Copy processed files into the app asset structure during implementation, using stable canonical cue names. Trim silence, reduce file size, and balance final loudness by listening in app. Preserve attribution in repository notices or app credits before shipping.

Alternatives considered:

- Ship the 96kHz/32-bit WAV source assets directly: rejected because they are larger than needed for short UI cues.
- Rename cue IDs to match original pack filenames: rejected because product code should use semantic cue names.

## Risks / Trade-offs

- Audio dependency introduces native/web behavior differences -> keep playback centralized, optional, and covered by mocked tests.
- Short UI cues can become annoying quickly -> enforce committed-state-only playback and keep P2 cues reserved until the required set feels quiet.
- Audio players can leak or overlap -> preload/reuse players through one lifecycle owner and stop/replay the same cue deliberately rather than creating ad hoc players.
- Asset processing can change perceived tone -> verify final cues in-app after compression rather than relying only on file metadata.
- Attribution can be forgotten during release -> keep `docs/audio-attribution.md` and include an implementation task to surface it in repository notices or app credits.

## Migration Plan

1. Install `expo-audio` using Expo's installer and add processed audio assets under the app asset tree.
2. Add Sonic Feedback storage, provider/hook, cue map, and playback utility with mocked tests.
3. Wire required first-pass cue triggers into Home, Card, Onboarding, Review, Entry Ritual, and language-change flows.
4. Add the Home submenu toggle with persisted default-on behavior.
5. Verify typecheck, targeted tests, and the app's critical path.
6. If rollback is needed, remove trigger calls and provider wiring while leaving source assets and attribution docs intact.

## Open Questions

- Which exact processed asset format should implementation use for the final app bundle: compressed WAV, MP3, AAC/M4A, or another Expo-supported local asset format?
