## ADDED Requirements

### Requirement: Erase flow clears local progress, archives, metrics, and saved language preference
The system SHALL remove all locally persisted deck responses, deck progress state, archived results, locally tracked completion metrics, and saved language preference when the user completes the erase-all-user-data flow. After the erase completes, the app SHALL behave as if none of that local persistence existed.

#### Scenario: User erases previously saved local progress
- **WHEN** the user confirms `Erase all user data`
- **AND** one or more Assessment Decks have saved responses or archived results
- **THEN** the saved deck progress is removed
- **AND** archived results are removed
- **AND** locally tracked metrics are removed
- **AND** no saved language preference remains
