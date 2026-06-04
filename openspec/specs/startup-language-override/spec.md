# startup-language-override Specification

## Purpose

Define web startup locale override from URL suffix: accept supported values, ignore unsupported safely, never persist automatically.

## Requirements

### Requirement: Web app accepts supported URL suffix locale override
The system SHALL accept a startup locale override for the current web session from a URL suffix using the same supported locale set as runtime localization. Supported suffixes map to `pt-BR` and `en`.

#### Scenario: English suffix forces English boot
- **WHEN** the web app opens with URL suffix `en`
- **THEN** initial rendered locale is `en`
- **AND** localized screens use English before any manual language change

#### Scenario: Portuguese suffix forces Portuguese boot
- **WHEN** the web app opens with URL suffix `pt-BR`
- **THEN** initial rendered locale is `pt-BR`

### Requirement: Unsupported suffix values are ignored
The system SHALL ignore unsupported web URL suffix locale values and continue normal locale resolution without crashing.

#### Scenario: Invalid suffix falls back safely
- **WHEN** the web app opens with URL suffix `es`
- **THEN** the override is ignored
- **AND** locale resolution continues using saved preference, then device locale, then default `pt-BR`

### Requirement: URL suffix override is not persisted automatically
The system SHALL treat URL suffix locale override as session-scoped input and SHALL NOT save it as user preference unless the user explicitly changes language in the app UI.

#### Scenario: Forced English URL does not replace saved preference
- **WHEN** the web app opens with URL suffix `en`
- **AND** the user does not change language from Home submenu
- **THEN** the session renders in English
- **AND** stored language preference remains unchanged
