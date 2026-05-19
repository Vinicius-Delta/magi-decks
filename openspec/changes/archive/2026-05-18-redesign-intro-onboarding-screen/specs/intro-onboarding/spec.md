## ADDED Requirements

### Requirement: First launch shows mandatory onboarding
The system SHALL show a first-launch onboarding flow before Home until the user completes it. The onboarding flow SHALL contain exactly two static screens in Brazilian Portuguese and SHALL preserve the app's existing visual language and reduced-motion expectations.

#### Scenario: User opens the app for the first time
- **WHEN** the user launches the app before completing onboarding
- **THEN** the app opens the onboarding flow instead of Home

#### Scenario: User completes onboarding
- **WHEN** the user reaches the final onboarding screen and activates `Começar diagnóstico`
- **THEN** onboarding is marked complete
- **AND** the app continues to Home

### Requirement: Onboarding supports back and forward navigation
The system SHALL allow the user to move forward and backward between the two onboarding screens. The final screen SHALL use the primary CTA label `Começar diagnóstico`.

#### Scenario: User moves between onboarding screens
- **WHEN** the user taps next or back within onboarding
- **THEN** the app shows the adjacent onboarding screen

#### Scenario: User reaches the final onboarding step
- **WHEN** the user views the second onboarding screen
- **THEN** the primary action reads `Começar diagnóstico`

### Requirement: Home can reopen or reset onboarding
The system SHALL provide a Home overflow menu entry to reopen onboarding on demand and a separate entry to reset onboarding state. Resetting onboarding SHALL clear only onboarding completion state.

#### Scenario: User reopens onboarding from Home
- **WHEN** the user selects `Rever onboarding` from the Home menu
- **THEN** the onboarding flow opens again

#### Scenario: User resets onboarding from Home
- **WHEN** the user selects `Reset onboarding` from the Home menu
- **THEN** onboarding completion state is cleared
- **AND** deck progress remains unchanged
