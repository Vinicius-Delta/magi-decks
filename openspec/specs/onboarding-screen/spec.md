# onboarding-screen Specification

## Purpose
TBD - created by archiving change remove-onboarding-ghost-number. Update Purpose after archive.
## Requirements
### Requirement: Onboarding screen omits decorative ghost number
The system SHALL render the onboarding screen without a large ghosted step number inside the onboarding card body. The onboarding screen SHALL continue to present the current step copy, swipe gestures, button actions, and completion behavior.

#### Scenario: First onboarding step renders cleanly
- **WHEN** the onboarding screen opens on the first step
- **THEN** the active card does not display a large ghosted step number inside the card body
- **AND** the step copy and navigation controls remain visible

#### Scenario: User advances through onboarding
- **WHEN** the user advances from one onboarding step to the next
- **THEN** the screen updates to the next step without introducing a ghosted number
- **AND** the existing swipe and button interactions continue to work

