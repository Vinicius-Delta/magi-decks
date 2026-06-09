# Delta for sonic-feedback

## MODIFIED Requirements

### Requirement: Sonic Feedback plays only for committed state changes
The system SHALL play Sonic Feedback only after a user action or system transition commits a change in assessment progress, navigation, settings, review, onboarding, or Focus Lens state. The system SHALL NOT play cues during drag progress, hover, scroll, press-down alone, canceled gestures, decorative animation, or failed persistence. The system SHALL prefer one cue per committed action and SHALL NOT stack multiple cues during one transition.

#### Scenario: User drags without committing
- **WHEN** the user drags a card or deck surface without crossing activation threshold
- **THEN** the system plays no Sonic Feedback cue

#### Scenario: User commits one action
- **WHEN** one user action successfully commits one Sonic Feedback-eligible state change
- **THEN** the system plays at most one cue for that action

#### Scenario: Persistence fails before cue
- **WHEN** a state change fails before persistence or acceptance
- **THEN** the system plays no cue

### Requirement: Focus Lens uses required cues
The system SHALL implement first-pass cues for Focus Lens. Revealing the focus card SHALL use `ritual-reveal` after reveal commits. Showing Focus Completion outcome SHALL use `focus-complete` after active focus is completed or cleared. These cues SHALL stay restrained and SHALL NOT turn Focus Lens into a reward loop.

#### Scenario: User reveals focus card
- **WHEN** the user commits Focus Lens Reveal Action
- **THEN** the system plays one `ritual-reveal` cue after reveal commits

#### Scenario: User completes active focus
- **WHEN** active Daily Focus Lock ends because the user completes revealed focus
- **THEN** the system plays one `focus-complete` cue when Focus Completion outcome appears

#### Scenario: Saved progress clears active focus
- **WHEN** saved progress updates outside Focus Lens make locked Next Focus no longer flagged-for-improvement
- **THEN** the system plays one `focus-complete` cue when Focus Completion outcome appears
