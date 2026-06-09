# Delta for user-data-reset

## MODIFIED Requirements

### Requirement: Erase flow clears Focus Lens state and cancels reminders
The system SHALL remove all persisted Focus Lens state when erase-all-user-data completes, including unlock state, remembered last-started focus, active Daily Focus Lock, and saved Focus Reminder state. If a Focus Reminder is scheduled, the system SHALL cancel it during the same erase flow.

#### Scenario: User erases while a Focus Reminder exists
- **WHEN** the user confirms `Erase all user data`
- **AND** a Focus Reminder is scheduled for an active Daily Focus Lock
- **THEN** the system cancels that reminder
- **AND** removes persisted Focus Lens state
- **AND** Focus Lens no longer resumes the erased focus state
