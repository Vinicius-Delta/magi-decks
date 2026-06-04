## Purpose

Define local persistence for diagnostic progress, metrics, and language.

## Requirements

### Requirement: Responses persist locally
The system SHALL save every Card response to local storage immediately after user interaction. Saved data SHALL include deck ID, card ID, response value (`Ja fiz` or `Preciso melhorar`), and timestamp.

#### Scenario: App closes mid-deck
- **WHEN** the user closes the app after answering 5 cards
- **THEN** reopening resumes at card 6 with prior responses intact

#### Scenario: Device loses power
- **WHEN** power is lost immediately after a response is recorded
- **THEN** that response is available on next launch

### Requirement: Completion metrics persist locally
The system SHALL store deck start events, deck completion events, and whether a user who completed one deck later starts another deck from the catalog.

#### Scenario: Completion metric saved
- **WHEN** a user completes a deck
- **THEN** a completion event is stored with deck ID and timestamp

#### Scenario: Cross-deck return metric saved
- **WHEN** a user who completed one deck starts a different deck from the catalog
- **THEN** a cross-deck engagement event is stored

### Requirement: No auth or cloud sync
The system SHALL NOT require login, account creation, network access, or cross-device sync.

#### Scenario: Offline usage
- **WHEN** the user uses the app in airplane mode
- **THEN** all features except OTA updates work normally

#### Scenario: New device install
- **WHEN** the user installs the app on a new device
- **THEN** no prior data is available

### Requirement: Language preference persists locally
The system SHALL persist the selected app language locally and apply it on future launches before primary diagnostic screens render. A supported web URL suffix override SHALL take precedence for that session only. If neither exists, locale SHALL resolve from device settings with fallback to `pt-BR`.

#### Scenario: User selects English
- **WHEN** the user changes language to `en` from the Home submenu
- **THEN** the app stores that preference locally
- **AND** future launches start in English until the user changes it or a supported web URL override is used

#### Scenario: First launch without preference
- **WHEN** no language preference exists
- **AND** no web URL locale override exists
- **THEN** the app resolves language from device locale mapping
- **AND** falls back to `pt-BR` when unsupported

#### Scenario: Startup override beats saved preference
- **WHEN** saved language is `pt-BR`
- **AND** the web app opens with URL suffix `en`
- **THEN** the session starts in English
- **AND** saved preference stays `pt-BR` until user changes it in app
