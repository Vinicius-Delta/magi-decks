## ADDED Requirements

### Requirement: Home submenu exposes an erase-all-user-data action
The system SHALL render an `Erase all user data` action in the Home submenu as a cross-app utility action. The action SHALL be presented alongside the existing Home submenu utilities rather than as a separate destination.

#### Scenario: User opens the Home submenu
- **WHEN** the user opens the Home submenu
- **THEN** the submenu includes an `Erase all user data` action

### Requirement: Erase-all-user-data action requires explicit confirmation
The system SHALL require an explicit destructive confirmation before deleting any persisted user data. The system SHALL provide a non-destructive cancel path that leaves stored data unchanged.

#### Scenario: User cancels the destructive confirmation
- **WHEN** the user selects `Erase all user data`
- **AND** the confirmation is shown
- **AND** the user cancels the action
- **THEN** the system does not erase any user data

#### Scenario: User confirms the destructive action
- **WHEN** the user selects `Erase all user data`
- **AND** the confirmation is shown
- **AND** the user confirms the action
- **THEN** the system starts the erase-all-user-data flow
