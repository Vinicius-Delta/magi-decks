## MODIFIED Requirements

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
