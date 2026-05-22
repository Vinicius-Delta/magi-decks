## ADDED Requirements

### Requirement: Onboarding shows segmented progress
The system SHALL render a segmented progress bar on the onboarding screen using the same visual style as the progress bar on `CardScreen`. The progress bar SHALL reflect the current onboarding step within the two-step flow.

#### Scenario: First onboarding step is visible
- **WHEN** the onboarding screen is shown on the first step
- **THEN** the segmented progress bar is visible
- **AND** the first segment is active
- **AND** the remaining segment is inactive

#### Scenario: Second onboarding step is visible
- **WHEN** the user advances to the second onboarding step
- **THEN** the segmented progress bar updates to show the second step as active
- **AND** the first segment remains completed

