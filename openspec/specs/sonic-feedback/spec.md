## Purpose

Define Sonic Feedback cues, preference behavior, and asset rules across core app flows.

## Requirements

### Requirement: Sonic Feedback preference is visible and persistent
The system SHALL enable Sonic Feedback by default and expose a visible Home submenu toggle to turn it off or on. The system SHALL persist that preference across restarts. Sonic Feedback SHALL remain separate from reduced-motion preferences.

#### Scenario: Default state
- **WHEN** the user opens the app without a saved Sonic Feedback preference
- **THEN** Sonic Feedback is enabled
- **AND** the Home submenu shows a visible toggle

#### Scenario: User disables Sonic Feedback
- **WHEN** the user turns Sonic Feedback off from Home submenu
- **THEN** the system persists disabled state
- **AND** the disabling action plays no final sound

#### Scenario: User enables Sonic Feedback
- **WHEN** the user turns Sonic Feedback back on from Home submenu
- **THEN** the system persists enabled state
- **AND** plays one `sound-on` cue after preference update succeeds

#### Scenario: User restarts app
- **WHEN** the user previously saved a Sonic Feedback preference
- **THEN** the app restores it on startup

### Requirement: Sonic Feedback plays only for committed state changes
The system SHALL play Sonic Feedback only after a user action or system transition commits a change in assessment progress, navigation, settings, review, onboarding, or Entry Ritual state. The system SHALL NOT play cues during drag progress, hover, scroll, press-down alone, canceled gestures, decorative animation, or failed persistence. The system SHALL prefer one cue per committed action and SHALL NOT stack multiple cues during one transition.

#### Scenario: User drags without committing
- **WHEN** the user drags a card or deck surface without crossing activation threshold
- **THEN** the system plays no Sonic Feedback cue

#### Scenario: User commits one action
- **WHEN** one user action successfully commits one Sonic Feedback-eligible state change
- **THEN** the system plays at most one cue for that action

#### Scenario: Persistence fails before cue
- **WHEN** a state change fails before persistence or acceptance
- **THEN** the system plays no cue

### Requirement: Core diagnostic loop uses required cues
The system SHALL implement required first-pass cues for the core diagnostic loop: `deck-start` when opening or resuming a deck, `answer-confirm` when committing `Ja fiz`, `answer-flag` when committing `Preciso melhorar`, and `deck-complete` when the final Card response completes a deck. These cues SHALL be gated by Sonic Feedback preference.

#### Scenario: User opens a deck
- **WHEN** the user taps a deck card or completes a committed right-swipe that opens or resumes a deck
- **THEN** the system plays one `deck-start` cue after entry commits

#### Scenario: User commits a Card response
- **WHEN** the user commits `Ja fiz` or `Preciso melhorar` for the current Card
- **THEN** the system plays one `answer-confirm` or `answer-flag` cue after commit succeeds
- **AND** treats the choices as neutral diagnostic siblings, not success and failure

#### Scenario: User completes final Card
- **WHEN** the user commits the final remaining Card response in a deck
- **THEN** the system plays one `deck-complete` cue after final commit succeeds and Review opens

#### Scenario: Sonic Feedback is disabled
- **WHEN** Sonic Feedback is disabled
- **AND** the user opens a deck, answers a Card, or completes a deck
- **THEN** the system plays no cue

### Requirement: Onboarding reuses deck cues
The system SHALL reuse Assessment Deck cues during onboarding. Step advance SHALL use `answer-confirm`, step back SHALL use `undo-reverse`, and onboarding completion into the diagnostic experience SHALL use `deck-start`.

#### Scenario: User advances onboarding
- **WHEN** the user commits moving forward to another onboarding step
- **THEN** the system plays one `answer-confirm` cue after the step advance succeeds

#### Scenario: User moves back in onboarding
- **WHEN** the user commits moving back to the previous onboarding step
- **THEN** the system plays one `undo-reverse` cue after step back succeeds

#### Scenario: User completes onboarding
- **WHEN** the user completes onboarding and enters the diagnostic experience
- **THEN** the system plays one `deck-start` cue before routing to Home in first-run mode

### Requirement: Review and settings use required cues
The system SHALL implement first-pass cues for Review and settings. The first review item expansion after entering Review SHALL use `paper-unfold` once per Review screen entry. Undoing an answer SHALL use `undo-reverse` only after undo succeeds. Changing language SHALL use `switch-tick` only after locale persistence succeeds. Turning Sonic Feedback on SHALL use `sound-on`; turning it off SHALL be silent.

#### Scenario: First Review item expands
- **WHEN** the first review item expands after entering Review
- **THEN** the system plays one `paper-unfold` cue
- **AND** repeated expands or collapses during the same Review entry play no extra `paper-unfold` cue

#### Scenario: User undoes an answer
- **WHEN** the user successfully undoes a previous answer
- **THEN** the system plays one `undo-reverse` cue after undo succeeds

#### Scenario: User changes language
- **WHEN** the user changes app language
- **THEN** the system plays one `switch-tick` cue after locale persistence succeeds

### Requirement: Entry Ritual uses required cues
The system SHALL implement first-pass cues for Entry Ritual. Revealing the ritual card SHALL use `ritual-reveal` after reveal commits. Showing Focus Completion outcome SHALL use `focus-complete` after active focus is completed or cleared. These cues SHALL stay restrained and SHALL NOT turn Entry Ritual into a reward loop.

#### Scenario: User reveals ritual card
- **WHEN** the user commits Ritual Reveal Action
- **THEN** the system plays one `ritual-reveal` cue after reveal commits

#### Scenario: User completes active focus
- **WHEN** active Daily Focus Lock ends because the user completes revealed focus
- **THEN** the system plays one `focus-complete` cue when Focus Completion outcome appears

#### Scenario: Saved progress clears active focus
- **WHEN** saved progress updates outside the ritual make locked Next Focus no longer flagged-for-improvement
- **THEN** the system plays one `focus-complete` cue when Focus Completion outcome appears

### Requirement: P2 cues are reserved but optional
The system SHALL reserve `shortcut-confirm` and `review-landing` as later optional cues. First-pass implementation SHALL still count as complete without them. If implemented, `shortcut-confirm` SHALL play only after web/PWA install shortcut is accepted, and `review-landing` SHALL be quieter or shorter than `deck-complete`.

#### Scenario: First pass ships without P2 cues
- **WHEN** all required P0 and P1 cues are implemented
- **AND** `shortcut-confirm` and `review-landing` are not wired
- **THEN** first-pass Sonic Feedback implementation is complete

#### Scenario: Install shortcut confirmation is added later
- **WHEN** web/PWA install shortcut confirmation is wired
- **AND** the user accepts the install result
- **THEN** the system plays one `shortcut-confirm` cue after the accepted result
- **AND** plays no cue when only fallback instructions are shown

#### Scenario: Review landing cue is added later
- **WHEN** `review-landing` is wired
- **AND** Review summary appears
- **THEN** the system plays one `review-landing` cue quieter or shorter than `deck-complete`

### Requirement: Sonic Feedback assets and attribution are preserved
The system SHALL use canonical cue names in product code and docs while treating files under `sound/` as Sonic Source Assets. The system SHALL process selected Tranquility source WAVs into app-ready assets before shipping and SHALL preserve CC BY 4.0 attribution for the Tranquility pack by Helton Yan.

#### Scenario: Implementation maps audio assets
- **WHEN** implementation wires Sonic Feedback playback
- **THEN** product code references canonical cue IDs, not original Tranquility filenames
- **AND** processed app assets map back to selected source assets documented in handoff

#### Scenario: App ships with Sonic Feedback
- **WHEN** Sonic Feedback is included in a shippable build
- **THEN** attribution for Tranquility by Helton Yan is available in repo notices or app credits
