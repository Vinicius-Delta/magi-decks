## Purpose

Define erase-all-user-data behavior across app surfaces.

## Requirements

### Requirement: Erase flow clears local progress, archives, metrics, and saved language
The system SHALL remove all locally persisted deck responses, deck progress state, archived results, tracked completion metrics, and saved language preference when erase-all-user-data completes. After erase, the app SHALL behave as if that local persistence never existed.

#### Scenario: User erases saved progress
- **WHEN** the user confirms `Erase all user data`
- **AND** one or more Assessment Decks have saved responses or archived results
- **THEN** saved deck progress is removed
- **AND** archived results are removed
- **AND** tracked metrics are removed
- **AND** no saved language preference remains

### Requirement: Erase flow returns app to onboarding first-run mode
The system SHALL treat a successful erase-all-user-data flow as removal of onboarding completion state. Immediately after erase, the app SHALL open onboarding in first-run mode instead of staying on the prior screen or entering onboarding review mode.

#### Scenario: User erases from Home submenu
- **WHEN** the user confirms `Erase all user data` from Home
- **THEN** the app opens `OnboardingScreen` in first-run mode
- **AND** the prior Home session does not remain active

### Requirement: Erase flow restores Sonic Feedback default
The system SHALL remove any saved Sonic Feedback preference when erase-all-user-data completes. After erase, Sonic Feedback SHALL return to the default enabled state used when no preference exists.

#### Scenario: User erased data after disabling Sonic Feedback
- **WHEN** the user previously saved Sonic Feedback as disabled
- **AND** the user confirms `Erase all user data`
- **THEN** the saved Sonic Feedback preference is removed
- **AND** Sonic Feedback returns to default enabled

### Requirement: Erase flow clears Entry Ritual state and cancels reminders
The system SHALL remove all persisted Entry Ritual state when erase-all-user-data completes, including unlock state, remembered last-started focus, active Daily Focus Lock, and saved Focus Reminder state. If a Focus Reminder is scheduled, the system SHALL cancel it during the same erase flow.

#### Scenario: User erases while a Focus Reminder exists
- **WHEN** the user confirms `Erase all user data`
- **AND** a Focus Reminder is scheduled for an active Daily Focus Lock
- **THEN** the system cancels that reminder
- **AND** removes persisted Entry Ritual state
- **AND** Entry Ritual no longer resumes the erased focus state
