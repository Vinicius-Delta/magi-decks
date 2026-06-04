# entry-ritual-web-preview Specification

## Purpose

Development-only web preview of EntryRitual states, hidden from production navigation.

## Requirements

### Requirement: EntryRitual preview shows each ritual state by URL subpath
The system SHALL provide a development-only preview of EntryRitual that renders the production `ImprovementCollectionScreen` component with a mock snapshot, bypassing AsyncStorage and network loading. The preview SHALL be available only on web development builds at `/dev/entry-ritual/:state`.

#### Scenario: Developer opens a specific state
- **WHEN** the app runs in a web development build
- **AND** the developer opens `/dev/entry-ritual/focus`
- **THEN** the system renders `ImprovementCollectionScreen`
- **AND** shows the `focus` state as if a daily focus item had been revealed
- **AND** the focus item shows real deck data from the current locale

#### Scenario: Developer opens all supported states
- **WHEN** the developer opens each supported `/dev/entry-ritual/:state` subpath in a web development build
- **THEN** the system renders the matching state with appropriate visual content

#### Scenario: Developer switches states with selector
- **WHEN** the developer views the preview and taps a different state chip
- **THEN** navigation updates to that state
- **AND** browser URL updates to the new `/dev/entry-ritual/:state`
- **AND** the component re-renders in the selected state

### Requirement: Preview chrome shows available states
The system SHALL display a preview chrome bar above EntryRitual in preview mode. The chrome SHALL include a horizontal row of state chips and a `DEV` badge.

#### Scenario: Preview chrome appears
- **WHEN** the system renders EntryRitual via `/dev/entry-ritual/:state`
- **THEN** preview chrome is visible at the top
- **AND** it shows chips for `loading`, `error`, `locked`, `pre-reveal`, `focus`, `completion`, and `no-focus`
- **AND** the active chip is highlighted
- **AND** it shows a `DEV` badge

### Requirement: Preview uses mock snapshots with realistic data
The system SHALL provide realistic mock snapshots for all 7 states. States that need `selectedItem` SHALL derive it from current-locale decks.

#### Scenario: Mock focus item contains real card data
- **WHEN** the system renders `/dev/entry-ritual/focus`
- **AND** locale is `pt-BR`
- **THEN** `tituloAcao`, `dica`, and `passos` come from real Portuguese deck cards
- **AND** `deckId` references a valid deck

#### Scenario: Mock completion reuses focus item
- **WHEN** the system renders `/dev/entry-ritual/completion`
- **THEN** completion shows the same mock `selectedItem` used in focus
- **AND** archive animation renders with that item's title and `dica`

### Requirement: Invalid preview state falls back safely
The system SHALL handle missing or invalid preview state segments gracefully.

#### Scenario: Invalid state segment
- **WHEN** the developer opens `/dev/entry-ritual/invalid-state`
- **THEN** the system defaults to `pre-reveal`

#### Scenario: Missing state segment
- **WHEN** the developer opens `/dev/entry-ritual`
- **THEN** the system defaults to `pre-reveal`
