# Sonic Feedback Handoff

## Purpose

This handoff defines the first Sonic Feedback palette for Gap Assessment. The sounds should feel like restrained paper, ink, and checklist feedback, not like game rewards.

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
| P1 | Add important polish to onboarding, review, and user settings | After P0 sounds feel balanced |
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

## P2 - Optional Confirmation Moments

These are useful, but they are easiest to overdo. Add only if the app still feels too quiet after P0 and P1.

### System Confirmation

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Install shortcut accepted | `shortcut-confirm` | Web/PWA install was accepted | Subtle confirmation cue | Play only after accepted install result, not when showing fallback instructions. |

### Review Landing

| Moment | Cue name | Intent | Direction | Notes |
| --- | --- | --- | --- | --- |
| Review summary appears | `review-landing` | The result surface has landed | Softer echo of completion | Optional. If used, it must be shorter/quieter than `deck-complete`. |

## Sound Families

Use these families when auditioning assets so similar sounds stay coherent.

### Paper Family

- `paper-unfold`

Character: dry, close, low-noise paper movement. This should feel like a review item opening, not like a book Foley flourish. Onboarding does not use a separate paper cue.

Recommended sources:

- BigSoundBank Turned Page: https://bigsoundbank.com/turned-page-s0164.html
- Freesound Page Turn: https://freesound.org/people/OwlStorm/sounds/151220/
- Freesound Paper: https://freesound.org/people/Breviceps/sounds/447932/
- Freesound Paper Folding: https://freesound.org/people/Anthousai/sounds/398896/

### Tactile UI Family

- `deck-start`
- `undo-reverse`
- `sound-on`
- `switch-tick`
- `shortcut-confirm`

Character: short, soft, and functional. These should sound like controls committing, not buttons beeping.

Recommended sources:

- Kenney UI Audio: https://kenney.nl/assets/ui-audio
- Kenney Interface Sounds: https://kenney.nl/assets/interface-sounds

### Diagnostic Mark Family

- `answer-confirm`
- `answer-flag`

Character: sibling cues with different meanings. `answer-confirm` can be a little crisper, like an ink stamp. `answer-flag` should be softer and slightly lower-energy, like marking a page for later.

Recommended sources:

- Kenney UI Audio: https://kenney.nl/assets/ui-audio
- Kenney Interface Sounds: https://kenney.nl/assets/interface-sounds
- Freesound stamp candidates if a literal stamp remains subtle enough.

### Completion Family

- `deck-complete`
- `review-landing`

Character: restrained resolution, not celebration. `deck-complete` can be the clearest tonal cue; `review-landing` should be a smaller echo.

Recommended sources:

- Kenney Music Jingles: https://kenney.nl/assets/music-jingles
- Kenney UI Audio: https://kenney.nl/assets/ui-audio

## Candidate Asset Map

| Cue name | Priority | Family | Primary source direction | Backup source direction |
| --- | --- | --- | --- | --- |
| `deck-start` | P0 | Tactile UI | Kenney Interface Sounds activation/click | Kenney UI Audio soft click |
| `answer-confirm` | P0 | Diagnostic Mark | Dry stamp-like cue | Kenney crisp click if stamp is too literal |
| `answer-flag` | P0 | Diagnostic Mark | Softer Kenney click/mark | Edited paper tick |
| `deck-complete` | P0 | Completion | Short Kenney Music Jingle | Layered soft UI chime |
| `paper-unfold` | P1 | Paper | Freesound Paper/Folding edit | BigSoundBank page turn trimmed quieter |
| `undo-reverse` | P1 | Tactile UI | Kenney reverse/down tick | Soft click pitched down |
| `sound-on` | P1 | Tactile UI | Kenney warm tick | `switch-tick` variant |
| `switch-tick` | P1 | Tactile UI | Kenney switch/click | Soft click variant |
| `shortcut-confirm` | P2 | Tactile UI | Kenney confirmation click/chime | `switch-tick` variant |
| `review-landing` | P2 | Completion | Softer `deck-complete` sibling | Short Kenney UI chime |

## Implementation Acceptance Checklist

- Every P0 cue is implemented and gated by the Sonic Feedback toggle.
- The Home submenu exposes the Sonic Feedback toggle.
- Sound preference persists across app restarts.
- Sound does not play while dragging, hovering, scrolling, or during decorative entrance animations.
- `answer-confirm` and `answer-flag` feel like sibling diagnostic choices.
- Onboarding reuses `answer-confirm`, `undo-reverse`, and `deck-start` instead of adding onboarding-only sounds.
- `deck-complete` does not feel motivational, arcade-like, or louder than the app's visual tone.
- Review item expansion plays only once per Review screen entry.
- Language change sound plays only after locale persistence succeeds.
- Web install confirmation only plays after accepted installation.
- Disabling Sonic Feedback does not play a final sound.

## Open Implementation Notes

- The app currently has `expo-haptics` but no audio dependency in `package.json`.
- Expo audio support should be selected before implementation and documented in the change proposal.
- Audio assets should be trimmed/compressed before shipping.
- Keep file names stable even if the underlying source files are swapped after auditioning.
- Keep the final palette small; reuse variants before adding extra files.
