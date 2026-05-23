## Purpose

Document local persistence behavior for diagnostic progress and preferences.
## Requirements
### Requirement: Responses are persisted locally
The system SHALL persist every card response to local storage immediately upon user interaction. The persisted data SHALL include the deck identifier, card identifier, response value ("Já fiz" or "Preciso melhorar"), and timestamp.

#### Scenario: App is closed and reopened mid-deck
- **WHEN** the user closes the app after answering 5 cards
- **THEN** reopening the app resumes the deck at card 6 with previous responses intact

#### Scenario: Device loses power during assessment
- **WHEN** the device loses power immediately after a response is recorded
- **THEN** the response is preserved and available upon next launch

### Requirement: Completion metrics are tracked locally
The system SHALL record the following metrics locally: deck start events, deck completion events, and whether a user who completed one deck later starts another deck from the catalog.

#### Scenario: Completion metric is stored
- **WHEN** a user completes a deck
- **THEN** a completion event is recorded with the deck identifier and timestamp

#### Scenario: Return metric is stored
- **WHEN** a user who previously completed one deck starts a different deck from the catalog
- **THEN** a cross-deck engagement event is recorded

### Requirement: No authentication or cloud sync
The system SHALL NOT require user login, account creation, or network connectivity to function. The system SHALL NOT synchronize data across devices or with any external service.

#### Scenario: Offline usage
- **WHEN** the user uses the app in airplane mode
- **THEN** all features except OTA updates function normally

#### Scenario: New device install
- **WHEN** the user installs the app on a new device
- **THEN** no prior data is available and assessments start from scratch

### Requirement: Local preferences persist language selection
The system SHALL persist the user-selected app language locally and apply it on future launches before rendering primary diagnostic screens. If a supported web URL suffix locale override is provided for the current session, the system SHALL apply that override before checking saved preference. If no startup override or saved preference exists, the system SHALL resolve locale from device settings with fallback to `pt-BR`.

#### Scenario: User selects English in Home submenu
- **WHEN** the user changes language to `en` from Home submenu
- **THEN** the app persists that preference locally
- **AND** subsequent app launches start in English until the user changes it again or a supported web URL suffix override is provided

#### Scenario: First launch without saved preference
- **WHEN** no language preference is stored
- **AND** no web URL suffix locale override is provided
- **THEN** the app resolves language from device locale mapping
- **AND** falls back to `pt-BR` when device locale is unsupported

#### Scenario: Startup override takes precedence over saved preference
- **WHEN** saved language preference is `pt-BR`
- **AND** the web app opens from a URL with locale suffix `en`
- **THEN** the current session starts in English
- **AND** the saved preference remains `pt-BR` until the user changes it in the app

