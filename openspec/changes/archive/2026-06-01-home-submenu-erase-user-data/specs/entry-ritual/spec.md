## ADDED Requirements

### Requirement: Erase flow clears Entry Ritual state and cancels saved Focus Reminders
The system SHALL remove all persisted Entry Ritual state when the erase-all-user-data flow completes, including unlock state, remembered last-started focus, active Daily Focus Lock, and saved Focus Reminder state. If a Focus Reminder is currently scheduled, the system SHALL cancel that reminder as part of the same erase flow so no stale reminder remains tied to erased state.

#### Scenario: User erases data while a Focus Reminder exists
- **WHEN** the user confirms `Erase all user data`
- **AND** a Focus Reminder is currently scheduled for an active Daily Focus Lock
- **THEN** the system cancels the scheduled Focus Reminder
- **AND** the persisted Entry Ritual state is removed
- **AND** Entry Ritual no longer resumes the erased focus state
