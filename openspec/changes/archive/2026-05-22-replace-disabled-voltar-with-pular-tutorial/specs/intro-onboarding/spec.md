## ADDED Requirements

### Requirement: Onboarding shows a skip button on the first step
The system SHALL show an enabled "Pular tutorial" secondary action on the first onboarding step instead of a disabled "Voltar" control.

#### Scenario: User views the first onboarding step
- **WHEN** the user opens onboarding on the first step
- **THEN** the secondary action is labeled "Pular tutorial" and is enabled

#### Scenario: Later steps keep the back action
- **WHEN** the user advances beyond the first onboarding step
- **THEN** the secondary action returns to the normal "Voltar" behavior

### Requirement: Skip tutorial exits through the current onboarding path
The system SHALL let the user bypass the remaining onboarding steps by tapping "Pular tutorial". The system SHALL preserve the current onboarding mode's exit behavior when doing so.

#### Scenario: First-run user skips the tutorial
- **WHEN** the user taps "Pular tutorial" during first-run onboarding
- **THEN** the app marks onboarding as seen and navigates to the same home entry point used after completing onboarding normally

#### Scenario: Review-mode user skips the tutorial
- **WHEN** the user taps "Pular tutorial" during review-mode onboarding
- **THEN** the app returns to the previous screen using the review-mode exit path
