## ADDED Requirements

### Requirement: Erase flow returns the app to onboarding first-run mode
The system SHALL treat a successful erase-all-user-data flow as removal of onboarding completion state. Immediately after the erase completes, the app SHALL open onboarding in first-run mode rather than leaving the user on the prior screen or entering onboarding review mode.

#### Scenario: User completes erase from the Home submenu
- **WHEN** the user confirms `Erase all user data` from Home
- **THEN** the app opens `OnboardingScreen` in first-run mode
- **AND** the prior Home session does not remain active
