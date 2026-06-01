## Purpose

Document the shared erase-all-user-data behavior across app surfaces.

## Requirements

### Requirement: Erase flow clears local progress, archives, metrics, and saved language preference
The system SHALL remove all locally persisted deck responses, deck progress state, archived results, locally tracked completion metrics, and saved language preference when the user completes the erase-all-user-data flow. After the erase completes, the app SHALL behave as if none of that local persistence existed.

#### Scenario: User erases previously saved local progress
- **WHEN** the user confirms `Erase all user data`
- **AND** one or more Assessment Decks have saved responses or archived results
- **THEN** the saved deck progress is removed
- **AND** archived results are removed
- **AND** locally tracked metrics are removed
- **AND** no saved language preference remains

### Requirement: Erase flow returns the app to onboarding first-run mode
The system SHALL treat a successful erase-all-user-data flow as removal of onboarding completion state. Immediately after the erase completes, the app SHALL open onboarding in first-run mode rather than leaving the user on the prior screen or entering onboarding review mode.

#### Scenario: User completes erase from the Home submenu
- **WHEN** the user confirms `Erase all user data` from Home
- **THEN** the app opens `OnboardingScreen` in first-run mode
- **AND** the prior Home session does not remain active

### Requirement: Erase flow restores Sonic Feedback to its default state
The system SHALL remove any saved Sonic Feedback preference when the erase-all-user-data flow completes. After the erase, Sonic Feedback SHALL return to the default enabled state used when no saved preference exists.

#### Scenario: User erased data after disabling Sonic Feedback
- **WHEN** the user previously saved Sonic Feedback as disabled
- **AND** the user confirms `Erase all user data`
- **THEN** the saved Sonic Feedback preference is removed
- **AND** Sonic Feedback returns to the default enabled state

### Requirement: Erase flow clears Entry Ritual state and cancels saved Focus Reminders
The system SHALL remove all persisted Entry Ritual state when the erase-all-user-data flow completes, including unlock state, remembered last-started focus, active Daily Focus Lock, and saved Focus Reminder state. If a Focus Reminder is currently scheduled, the system SHALL cancel that reminder as part of the same erase flow so no stale reminder remains tied to erased state.

#### Scenario: User erases data while a Focus Reminder exists
- **WHEN** the user confirms `Erase all user data`
- **AND** a Focus Reminder is currently scheduled for an active Daily Focus Lock
- **THEN** the system cancels the scheduled Focus Reminder
- **AND** the persisted Entry Ritual state is removed
- **AND** Entry Ritual no longer resumes the erased focus state
