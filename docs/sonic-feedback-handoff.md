# Sonic Feedback Handoff

## Purpose

This handoff defines the first Sonic Feedback palette for Gap Assessment. The sounds should feel like restrained paper, ink, and checklist feedback, not like game rewards.

The WAV files currently selected under `sound/` are Sonic Source Assets. Keep product code and documentation anchored on the canonical cue names below, even if the underlying Tranquility source asset is swapped later.

Keep the current grouped `sound/` folders while auditioning source assets. During implementation, final trimmed/compressed files may be copied into the app's asset structure as long as the canonical cue names remain stable.

## Product Rules

- Sonic Feedback is enabled by default.
- The Home screen submenu must include a visible Sonic Feedback toggle.
- Sounds play only on committed state changes, not continuous drag, hover, scroll, or decorative motion.
- Card responses use confirm vs flag semantics, not success vs failure.
- Disabling sound should be silent; silence is the confirmation.
- Keep each cue short, quiet, and tactile.
- Prefer one sound per committed action; avoid stacked sounds during a single transition.
- Onboarding reuses Assessment Deck cues instead of introducing a separate onboarding sound palette.

## Priority Summary

| Priority | Goal | Implement when |
| --- | --- | --- |
| P0 | Make the core diagnostic loop feel responsive and intentional | First implementation pass |
| P1 | Add important polish to onboarding, review, Entry Ritual, and user settings | After P0 sounds feel balanced |
| P2 | Add optional confirmation moments that are useful but not central | Only after P0/P1 are quiet and non-annoying |

## P0 - Core Diagnostic Loop

These cues carry the main product loop: choose a deck, answer cards, finish an Assessment Deck.

### Deck Navigation

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Deck start or resume | `deck-start` | The user committed to opening an Assessment Deck | Short ignition/tactile activate | Play for tap or committed right-swipe that opens a deck. |

### Diagnostic Responses

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| "Ja fiz" response committed | `answer-confirm` | Evidence is marked as present | Crisp ink-stamp mark | This is a Confirm Cue, not a success sound. |
| "Preciso melhorar" response committed | `answer-flag` | Evidence is flagged for review | Soft bookmark/flag mark | This is a Flag Cue, not a failure sound. |

### Completion

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Final card answered | `deck-complete` | The Assessment Deck is complete | Restrained completion chime | This is the strongest cue in the set, but still quiet and diagnostic. |

## P1 - Important Flow Polish

These cues support moments users will notice, but they should not compete with the P0 diagnostic loop.

### Onboarding Reuse

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Onboarding step advance | `answer-confirm` | The next guidance card is committed | Reuse the Assessment Deck confirm cue | Play when moving forward to another onboarding step by button or committed swipe. Do not add a separate page-turn cue. |
| Onboarding step back | `undo-reverse` | The previous guidance card is restored | Reuse the Assessment Deck undo cue | Play when moving back by button or committed swipe. |
| Onboarding completion / open diagnostic | `deck-start` | The user finished onboarding and is entering the diagnostic | Reuse the deck start cue | Play before routing to Home in first-run mode. Avoid a separate ready or celebration sound. |

### Paper Navigation

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| First review item expanded after entering Review | `paper-unfold` | The tactical plan opens | Very soft paper unfold | Play once per Review screen entry. Do not play for repeated expand/collapse. |

### Reversal

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Undo answer | `undo-reverse` | A previous response was reversed | Small reverse tick | Play only after undo succeeds. |

### Settings

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Sonic Feedback enabled | `sound-on` | Sound was turned back on | Tiny warm tick | Play only when enabling. Do not play when disabling. |
| Language changed | `switch-tick` | A setting change was committed | Small switch cue | Play after locale persistence succeeds. |

### Entry Ritual

Entry Ritual cues are part of the first Sonic Feedback implementation pass. Keep them restrained and state-change-driven so the ritual gains tactility without becoming a mini-game.

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Ritual reveal committed | `ritual-reveal` | The user committed to revealing today's Next Focus | Quiet reveal cue | Use `sound/4_Entry_Ritual/ritual-reveal.wav` as the selected source asset; formerly `daily-reveal.wav`. |
| Focus completion appears | `focus-complete` | The locked Next Focus is no longer flagged for improvement | Restrained completion cue | Use `sound/4_Entry_Ritual/focus-complete.wav` as the selected source asset; formerly `daily-completed.wav`. |

## P2 - Optional Confirmation Moments

These are useful, but they are easiest to overdo. Add only if the app still feels too quiet after P0 and P1.

### System Confirmation

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Install shortcut accepted | `shortcut-confirm` | Web/PWA install was accepted | Subtle confirmation cue | Play only after accepted install result, not when showing fallback instructions. |

### Review Landing

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Review summary appears | `review-landing` | The result surface has landed | Softer echo of completion | Later/optional. If used, it must be shorter/quieter than `deck-complete`. |

## Sound Families

Use these families when auditioning assets so similar sounds stay coherent.

### Paper Family

- `paper-unfold`

Character: dry, close, low-noise paper movement. This should feel like a review item opening, not like a book Foley flourish. Onboarding does not use a separate paper cue.

Selected source asset:

- `sound/3_Review/paper-unfold.wav`

### Tactile UI Family

- `deck-start`
- `undo-reverse`
- `sound-on`
- `switch-tick`
- `shortcut-confirm`

Character: short, soft, and functional. These should sound like controls committing, not buttons beeping.

Selected source assets:

- `sound/1_Home/deck-start.wav`
- `sound/2_Card/undo-reverse.wav`
- `sound/1_Home/sound-on.wav`
- `sound/1_Home/switch-tick.wav`
- `sound/shortcut-confirm.wav`

### Diagnostic Mark Family

- `answer-confirm`
- `answer-flag`

Character: sibling cues with different meanings. `answer-confirm` can be a little crisper, like an ink stamp. `answer-flag` should be softer and slightly lower-energy, like marking a page for later.

Selected source assets:

- `sound/2_Card/answer-confirm.wav`
- `sound/2_Card/answer-flag.wav`

### Completion Family

- `deck-complete`
- `review-landing`
- `ritual-reveal`
- `focus-complete`

Character: restrained resolution, not celebration. `deck-complete` can be the clearest tonal cue; `review-landing` should be a smaller echo.

Selected source assets:

- `sound/deck-complete.wav`
- `sound/3_Review/review-landing.wav`
- `sound/4_Entry_Ritual/ritual-reveal.wav`
- `sound/4_Entry_Ritual/focus-complete.wav`

## Selected Asset Map

This table defines the canonical cue set and selected source files. These files may still be trimmed or compressed before shipping, but cue names should remain stable.

| Cue name | Priority | Family | Selected source asset | Notes |
| --- | --- | --- | --- | --- |
| `deck-start` | P0 | Tactile UI | `sound/1_Home/deck-start.wav` | Deck start or resume. |
| `answer-confirm` | P0 | Diagnostic Mark | `sound/2_Card/answer-confirm.wav` | Confirm Cue for "Ja fiz". |
| `answer-flag` | P0 | Diagnostic Mark | `sound/2_Card/answer-flag.wav` | Flag Cue for "Preciso melhorar". |
| `deck-complete` | P0 | Completion | `sound/deck-complete.wav` | Strongest diagnostic-loop cue, but still restrained. |
| `paper-unfold` | P1 | Paper | `sound/3_Review/paper-unfold.wav` | Play once per Review screen entry. |
| `undo-reverse` | P1 | Tactile UI | `sound/2_Card/undo-reverse.wav` | Play only after undo succeeds. |
| `sound-on` | P1 | Tactile UI | `sound/1_Home/sound-on.wav` | Play only when enabling Sonic Feedback. |
| `switch-tick` | P1 | Tactile UI | `sound/1_Home/switch-tick.wav` | Play after locale persistence succeeds. |
| `ritual-reveal` | P1 | Completion | `sound/4_Entry_Ritual/ritual-reveal.wav` | Quiet reveal cue for the Entry Ritual. |
| `focus-complete` | P1 | Completion | `sound/4_Entry_Ritual/focus-complete.wav` | Restrained completion cue for the Focus Completion Screen. |
| `shortcut-confirm` | P2 | Tactile UI | `sound/shortcut-confirm.wav` | Later/optional; reserved source asset only. |
| `review-landing` | P2 | Completion | `sound/3_Review/review-landing.wav` | Later/optional; use only if Review still feels too quiet. |

## Selected Source Assets

Source pack: Tranquility by Helton Yan, https://heltonyan.itch.io/tranquility

License note: the pack page lists CC BY 4.0 attribution. Preserve attribution in the app credits or repository notices before shipping.

Current local inventory:

| Source asset | Current role |
| --- | --- |
| `sound/deck-complete.wav` | Selected source asset for `deck-complete`; formerly `notification.wav` |
| `sound/shortcut-confirm.wav` | Selected source asset for later/optional `shortcut-confirm`; formerly `generic-tap.wav` |
| `sound/1_Home/deck-start.wav` | Selected source asset for `deck-start` |
| `sound/1_Home/sound-on.wav` | Selected source asset for `sound-on`; formerly `option-on.wav` |
| `sound/1_Home/switch-tick.wav` | Selected source asset for `switch-tick` |
| `sound/2_Card/answer-confirm.wav` | Selected source asset for `answer-confirm`; formerly `swipe-right.wav` |
| `sound/2_Card/answer-flag.wav` | Selected source asset for `answer-flag`; formerly `swipe-left.wav` |
| `sound/2_Card/undo-reverse.wav` | Selected source asset for `undo-reverse` |
| `sound/3_Review/paper-unfold.wav` | Selected source asset for `paper-unfold`; formerly `review-expand.wav` |
| `sound/3_Review/review-landing.wav` | Selected source asset reserved for later/optional `review-landing` |
| `sound/4_Entry_Ritual/focus-complete.wav` | Selected source asset for `focus-complete`; formerly `daily-completed.wav` |
| `sound/4_Entry_Ritual/ritual-reveal.wav` | Selected source asset for `ritual-reveal`; formerly `daily-reveal.wav` |

## Implementation Scope

Required first-pass cues:

- `deck-start`
- `answer-confirm`
- `answer-flag`
- `deck-complete`
- `paper-unfold`
- `undo-reverse`
- `sound-on`
- `switch-tick`
- `ritual-reveal`
- `focus-complete`

Reserved later/optional cues:

- `shortcut-confirm`
- `review-landing`

## Audio Processing Guidance

- Trim leading and trailing silence before shipping.
- Compress or transcode the 96kHz/32-bit Tranquility WAVs into app-appropriate assets before shipping.
- Keep cues short, quiet, and tactile; final loudness should be balanced by listening in the app, not by document-only targets.
- Avoid making `deck-complete`, `ritual-reveal`, or `focus-complete` feel like rewards or celebrations.
- Keep original source assets available while auditioning, even if implementation uses processed copies.

## Implementation Acceptance Checklist

- Every P0 cue is implemented and gated by the Sonic Feedback toggle.
- Every P1 cue listed in required first-pass scope is implemented and gated by the Sonic Feedback toggle.
- P2 cues are reserved but not required for the first pass.
- The Home submenu exposes the Sonic Feedback toggle.
- Sound preference persists across app restarts.
- Sound does not play while dragging, hovering, scrolling, or during decorative entrance animations.
- `answer-confirm` and `answer-flag` feel like sibling diagnostic choices.
- Onboarding reuses `answer-confirm`, `undo-reverse`, and `deck-start` instead of adding onboarding-only sounds.
- `deck-complete` does not feel motivational, arcade-like, or louder than the app's visual tone.
- Review item expansion plays only once per Review screen entry.
- Entry Ritual reveal and Focus Completion cues are implemented in the first pass and gated by the Sonic Feedback toggle.
- Language change sound plays only after locale persistence succeeds.
- Web install confirmation only plays after accepted installation.
- Disabling Sonic Feedback does not play a final sound.

## Open Implementation Notes

- The app currently has `expo-haptics` but no audio dependency in `package.json`.
- Expo audio support should be selected before implementation and documented in the change proposal.
- Tranquility source WAVs are 96kHz/32-bit and should be trimmed/compressed before shipping.
- Keep file names stable even if the underlying source files are swapped after auditioning.
- Keep the final palette small; reuse variants before adding extra files.
