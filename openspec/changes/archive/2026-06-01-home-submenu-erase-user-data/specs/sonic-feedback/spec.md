## ADDED Requirements

### Requirement: Erase flow restores Sonic Feedback to its default state
The system SHALL remove any saved Sonic Feedback preference when the erase-all-user-data flow completes. After the erase, Sonic Feedback SHALL return to the default enabled state used when no saved preference exists.

#### Scenario: User erased data after disabling Sonic Feedback
- **WHEN** the user previously saved Sonic Feedback as disabled
- **AND** the user confirms `Erase all user data`
- **THEN** the saved Sonic Feedback preference is removed
- **AND** Sonic Feedback returns to its default enabled state
