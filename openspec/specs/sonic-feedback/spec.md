## Purpose

Document the Sonic Feedback cue contract across the app's core flows.

## Requirements

### Requirement: Sonic Feedback preference is visible and persistent
The system SHALL enable Sonic Feedback by default and SHALL expose a visible Home submenu toggle that lets the user turn Sonic Feedback off or back on. The system SHALL persist the preference across app restarts. The system SHALL treat Sonic Feedback as separate from reduced-motion preferences.

#### Scenario: User sees default Sonic Feedback state
- **WHEN** the user opens the app without a saved Sonic Feedback preference
- **THEN** Sonic Feedback is enabled
- **AND** the Home submenu shows a visible Sonic Feedback toggle

#### Scenario: User disables Sonic Feedback
- **WHEN** the user turns Sonic Feedback off from the Home submenu
- **THEN** the system persists Sonic Feedback as disabled
- **AND** the disabling action plays no final sound

#### Scenario: User enables Sonic Feedback
- **WHEN** the user turns Sonic Feedback back on from the Home submenu
- **THEN** the system persists Sonic Feedback as enabled
- **AND** the system plays one `sound-on` cue after the preference update succeeds

#### Scenario: User restarts the app
- **WHEN** the user has previously saved a Sonic Feedback preference
- **THEN** the app restores that saved Sonic Feedback preference on startup

### Requirement: Sonic Feedback plays only for committed state changes
The system SHALL play Sonic Feedback only after a user action or system transition commits an assessment progress, navigation, settings, review, onboarding, or Entry Ritual state change. The system SHALL NOT play Sonic Feedback during drag progress, hover, scroll, press-down alone, cancelled gestures, decorative animation, or failed persistence. The system SHALL prefer one cue per committed action and SHALL NOT stack multiple cues during a single transition.

#### Scenario: User drags without committing
- **WHEN** the user drags a card or deck surface without crossing the activation threshold
- **THEN** the system plays no Sonic Feedback cue

#### Scenario: User commits one action
- **WHEN** a single user action successfully commits one Sonic Feedback-eligible state change
- **THEN** the system plays at most one Sonic Feedback cue for that action

#### Scenario: Persistence fails before a cue
- **WHEN** a state change fails before it is persisted or accepted
- **THEN** the system plays no Sonic Feedback cue for that failed action

### Requirement: Core diagnostic loop uses required Sonic Feedback cues
The system SHALL implement required first-pass Sonic Feedback cues for the core diagnostic loop: `deck-start` when opening or resuming an Assessment Deck, `answer-confirm` when committing "Ja fiz", `answer-flag` when committing "Preciso melhorar", and `deck-complete` when the final Card response completes an Assessment Deck. These cues SHALL be gated by the Sonic Feedback preference.

#### Scenario: User opens an Assessment Deck
- **WHEN** the user taps a deck card or completes a committed right-swipe that opens or resumes an Assessment Deck
- **THEN** the system plays one `deck-start` cue after deck entry is committed

#### Scenario: User commits a Card response
- **WHEN** the user commits "Ja fiz" or "Preciso melhorar" for the current Card
- **THEN** the system plays one `answer-confirm` or `answer-flag` cue after the response commit succeeds
- **AND** the cue treats the choices as neutral diagnostic siblings rather than success and failure states

#### Scenario: User completes the final Card
- **WHEN** the user commits the final remaining Card response in an Assessment Deck
- **THEN** the system plays one `deck-complete` cue after the final response commit succeeds and the deck transitions to Review

#### Scenario: Sonic Feedback is disabled during the diagnostic loop
- **WHEN** Sonic Feedback is disabled
- **AND** the user opens a deck, answers a Card, or completes a deck
- **THEN** the system plays no Sonic Feedback cue

### Requirement: Onboarding reuses Assessment Deck Sonic Feedback cues
The system SHALL reuse Assessment Deck Sonic Feedback cues during onboarding instead of introducing onboarding-only cues. Onboarding step advance SHALL use `answer-confirm`, onboarding step back SHALL use `undo-reverse`, and onboarding completion into the diagnostic experience SHALL use `deck-start`.

#### Scenario: User advances onboarding
- **WHEN** the user commits moving forward to another onboarding step
- **THEN** the system plays one `answer-confirm` cue after the step advance succeeds

#### Scenario: User moves back in onboarding
- **WHEN** the user commits moving back to the previous onboarding step
- **THEN** the system plays one `undo-reverse` cue after the step back succeeds

#### Scenario: User completes onboarding
- **WHEN** the user completes onboarding and enters the diagnostic experience
- **THEN** the system plays one `deck-start` cue before routing to Home in first-run mode

### Requirement: Review and settings use required Sonic Feedback cues
The system SHALL implement required first-pass Sonic Feedback cues for Review and settings. The first review item expansion after entering Review SHALL use `paper-unfold` once per Review screen entry. Undoing an answer SHALL use `undo-reverse` only after undo succeeds. Changing language SHALL use `switch-tick` only after locale persistence succeeds. Turning Sonic Feedback on SHALL use `sound-on`; turning it off SHALL be silent.

#### Scenario: First Review item expands
- **WHEN** the first review item expands after the user enters Review
- **THEN** the system plays one `paper-unfold` cue
- **AND** repeated expand or collapse actions during the same Review screen entry play no additional `paper-unfold` cue

#### Scenario: User undoes an answer
- **WHEN** the user successfully undoes a previous answer
- **THEN** the system plays one `undo-reverse` cue after the undo succeeds

#### Scenario: User changes language
- **WHEN** the user changes the app language
- **THEN** the system plays one `switch-tick` cue after locale persistence succeeds

### Requirement: Entry Ritual uses required Sonic Feedback cues
The system SHALL implement required first-pass Sonic Feedback cues for Entry Ritual. Revealing the ritual card SHALL use `ritual-reveal` after the reveal commits. Showing the Focus Completion outcome SHALL use `focus-complete` after the active focus is completed or cleared. These cues SHALL remain restrained and SHALL NOT turn the Entry Ritual into a game-like reward loop.

#### Scenario: User reveals the ritual card
- **WHEN** the user commits the Ritual Reveal Action
- **THEN** the system plays one `ritual-reveal` cue after the reveal commits

#### Scenario: User completes the active focus
- **WHEN** the active Daily Focus Lock ends because the user completes the revealed focus
- **THEN** the system plays one `focus-complete` cue when the Focus Completion outcome appears

#### Scenario: Saved progress clears the active focus
- **WHEN** saved progress updates outside the ritual make the locked Next Focus no longer flagged-for-improvement
- **THEN** the system plays one `focus-complete` cue when the Focus Completion outcome appears

### Requirement: P2 Sonic Feedback cues are reserved but optional
The system SHALL reserve `shortcut-confirm` and `review-landing` as later/optional Sonic Feedback cues. The first implementation pass SHALL NOT be considered incomplete if these P2 cues are not wired. If implemented, `shortcut-confirm` SHALL play only after a web/PWA install shortcut is accepted, and `review-landing` SHALL be quieter or shorter than `deck-complete`.

#### Scenario: First pass ships without P2 cues
- **WHEN** all required P0 and P1 Sonic Feedback cues are implemented
- **AND** `shortcut-confirm` and `review-landing` are not wired
- **THEN** Sonic Feedback first-pass implementation is complete

#### Scenario: Install shortcut confirmation is implemented later
- **WHEN** web/PWA install shortcut confirmation is wired
- **AND** the user accepts the install result
- **THEN** the system plays one `shortcut-confirm` cue after the accepted result
- **AND** the system plays no cue when only fallback instructions are shown

#### Scenario: Review landing cue is implemented later
- **WHEN** `review-landing` is wired
- **AND** the Review summary appears
- **THEN** the system plays one `review-landing` cue that is quieter or shorter than `deck-complete`

### Requirement: Sonic Feedback assets and attribution are preserved
The system SHALL use canonical cue names for product code and documentation while treating files under `sound/` as Sonic Source Assets. The system SHALL process selected Tranquility source WAVs into app-ready assets before shipping and SHALL preserve CC BY 4.0 attribution for the Tranquility pack by Helton Yan.

#### Scenario: Implementation maps audio assets
- **WHEN** implementation wires Sonic Feedback playback
- **THEN** product code references canonical cue IDs rather than original Tranquility source filenames
- **AND** processed app assets map back to the selected source assets documented in the handoff

#### Scenario: App ships with Sonic Feedback
- **WHEN** Sonic Feedback is included in a shippable build
- **THEN** attribution for Tranquility by Helton Yan is available in repository notices or app credits
