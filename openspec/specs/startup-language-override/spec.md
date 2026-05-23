# startup-language-override Specification

## Purpose
Define startup locale override behavior for web sessions: accept supported URL suffix locales for initial render, ignore unsupported values safely, and never persist URL-forced locale without explicit user action.
## Requirements
### Requirement: Web app accepts a supported URL suffix locale override
The system SHALL accept a startup locale override for the current web app session from a URL suffix using the same supported locale set as the runtime localization system. Supported suffix values SHALL map to `pt-BR` and `en`.

#### Scenario: Supported English suffix forces English boot
- **WHEN** the web app opens from a URL with locale suffix `en`
- **THEN** the initial rendered app locale is `en`
- **AND** localized screens use English copy before any manual language change

#### Scenario: Supported Portuguese suffix forces Portuguese boot
- **WHEN** the web app opens from a URL with locale suffix `pt-BR`
- **THEN** the initial rendered app locale is `pt-BR`

### Requirement: Unsupported URL suffix locale values are ignored
The system SHALL ignore unsupported web URL suffix locale values and continue normal locale resolution without crashing.

#### Scenario: Invalid suffix falls back safely
- **WHEN** the web app opens from a URL with locale suffix `es`
- **THEN** the override is ignored
- **AND** locale resolution continues using saved preference, then device locale, then default `pt-BR`

### Requirement: URL suffix override is not persisted automatically
The system SHALL treat the web URL suffix locale override as session-scoped input and SHALL NOT save it as the user's language preference unless the user explicitly changes language in the app UI.

#### Scenario: Forced English URL does not replace saved preference
- **WHEN** the web app opens from a URL with locale suffix `en`
- **AND** the user does not change language from the Home submenu
- **THEN** the current session renders in English
- **AND** the stored language preference remains unchanged
