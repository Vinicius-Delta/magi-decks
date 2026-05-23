## MODIFIED Requirements

### Requirement: Local preferences persist language selection
The system SHALL persist the user-selected app language locally and apply it on future launches before rendering primary diagnostic screens. If no saved preference exists, the system SHALL resolve locale from device settings with fallback to `pt-BR`.

#### Scenario: User selects English in Home submenu
- **WHEN** the user changes language to `en` from Home submenu
- **THEN** the app persists that preference locally
- **AND** subsequent app launches start in English until the user changes it again

#### Scenario: First launch without saved preference
- **WHEN** no language preference is stored
- **THEN** the app resolves language from device locale mapping
- **AND** falls back to `pt-BR` when device locale is unsupported
