## ADDED Requirements

### Requirement: Onboarding completion is stored locally
The system SHALL persist onboarding completion state locally on device.

#### Scenario: User completes onboarding
- **WHEN** the user finishes onboarding
- **THEN** the app stores onboarding as seen locally

### Requirement: App startup respects onboarding completion state
The system SHALL load onboarding completion state at startup and use it to choose the initial route.

#### Scenario: App starts after onboarding was completed
- **WHEN** the app launches and onboarding completion has already been stored
- **THEN** the app starts at Home

#### Scenario: App starts before onboarding was completed
- **WHEN** the app launches and onboarding completion has not been stored
- **THEN** the app starts at onboarding

### Requirement: Reset only clears onboarding state
The system SHALL provide a reset operation that clears only onboarding completion state and does not modify deck progress or completion metrics.

#### Scenario: User resets onboarding
- **WHEN** the user triggers the onboarding reset action
- **THEN** onboarding completion state is removed
- **AND** deck progress remains unchanged
