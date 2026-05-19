## ADDED Requirements

### Requirement: First launch is gated before Home
The system SHALL route first-time users through onboarding before Home is shown. After onboarding is completed, the normal Home -> Card -> Review flow SHALL remain unchanged.

#### Scenario: First launch opens onboarding first
- **WHEN** the app starts for a user who has not completed onboarding
- **THEN** onboarding appears before Home

#### Scenario: Completed onboarding lands on Home
- **WHEN** the user completes onboarding through `Começar diagnóstico`
- **THEN** the app navigates to Home

#### Scenario: Existing assessment flow still works
- **WHEN** the user has already completed onboarding
- **THEN** the user can continue using the existing deck assessment flow from Home
