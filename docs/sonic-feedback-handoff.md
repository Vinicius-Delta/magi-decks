# Sonic Feedback Handoff

## Purpose

Sonic Feedback is an optional, restrained audio layer for major product transitions in Gap Assessment. It should make a few important commitments feel tactile without making the diagnostic flow noisy, game-like, or reward-driven.

The WAV files under `sound/` are Sonic Source Assets. Implementation may use processed app assets, but product behavior should stay anchored on the active cue names below.

## Product Rules

- Sonic Feedback is enabled by default.
- The Home screen submenu includes a visible Sonic Feedback Toggle.
- Audio is gated by the Sonic Feedback Toggle, not by reduced-motion preference.
- Sounds play only for the active cue set below.
- Per-card answers, undo, onboarding, Review Summary expansion, language changes, and Sonic Feedback Toggle changes are silent.
- Disabling or enabling Sonic Feedback is silent; the toggle state is the confirmation.
- Prefer at most one sound during a single transition.
- Keep each cue short, quiet, and diagnostic, not celebratory.

## Active Cue Set

| Moment | Cue name | Intent | Current app source |
| --- | --- | --- | --- |
| Assessment Deck opened from Deck Catalog | `deck-start` | The user committed to opening an Assessment Deck | `switch-tick.m4a` |
| Final Card answer completes an Assessment Deck | `deck-complete` | The Assessment Deck is complete | `deck-complete.m4a` |
| Ritual Reveal Action committed | `ritual-reveal` | The user committed to revealing today's Next Focus | `ritual-reveal.m4a` |
| Focus Completion Screen appears | `focus-complete` | The locked Next Focus is no longer flagged for improvement | `focus-complete.m4a` |

## Silent Moments

These moments are intentionally silent because they were repetitive or low-value as audio:

- Card responses: no `answer-confirm` or `answer-flag` audio.
- Undo answer: no `undo-reverse` audio.
- Onboarding step forward/back and onboarding completion.
- Review Summary item auto-expansion and manual expansion.
- Sonic Feedback Toggle enable/disable.
- Language changes.
- Optional PWA or shortcut confirmation.

Card responses may still use non-audio haptic feedback where supported. Confirm Cue and Flag Cue are neutral diagnostic meanings, not success/failure sounds.

## Source Assets

Source pack: Tranquility by Helton Yan, https://heltonyan.itch.io/tranquility

License note: the pack page lists CC BY 4.0 attribution. Preserve attribution in app notices or credits before shipping Sonic Feedback.

Current local inventory may include inactive source assets kept for history or future auditioning. Do not treat every file under `sound/` as an active cue.

| Source asset | Current role |
| --- | --- |
| `sound/deck-complete.wav` | Source asset for `deck-complete`; formerly `notification.wav` |
| `sound/1_Home/deck-start.wav` | Source asset family for `deck-start`; app currently uses processed `switch-tick.m4a` |
| `sound/1_Home/switch-tick.wav` | Source asset family used by current `deck-start` app asset |
| `sound/4_Entry_Ritual/ritual-reveal.wav` | Source asset for `ritual-reveal`; formerly `daily-reveal.wav` |
| `sound/4_Entry_Ritual/focus-complete.wav` | Source asset for `focus-complete`; formerly `daily-completed.wav` |

Inactive source assets include answer, undo, paper, settings, shortcut, and review-landing sounds. Keep them only as source inventory unless a new product decision reactivates them.

## Implementation Acceptance Checklist

- Only `deck-start`, `deck-complete`, `ritual-reveal`, and `focus-complete` are present in the Sonic Feedback cue registry.
- Every active cue is gated by the Sonic Feedback Toggle.
- Sound preference persists across app restarts.
- Per-card answers, undo, onboarding, Review Summary expansion, language changes, and Sonic Feedback Toggle changes do not play audio.
- `deck-complete`, `ritual-reveal`, and `focus-complete` stay restrained and diagnostic, not motivational or arcade-like.
- Sonic Feedback playback failures never block app flow.

## Processing Guidance

- Trim leading and trailing silence before shipping.
- Compress or transcode source WAVs into app-appropriate assets before bundling.
- Balance final loudness by listening in the app, not by document-only targets.
- Keep cue names stable even if the underlying source files change after auditioning.
