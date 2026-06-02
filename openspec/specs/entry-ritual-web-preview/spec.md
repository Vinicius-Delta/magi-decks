# entry-ritual-web-preview Specification

## Purpose

Development-only preview of EntryRitual states through a web-only URL pattern, hidden from production navigation.

## Requirements
### Requirement: EntryRitual preview shows each ritual state via URL subpath

The system SHALL provide a development-only preview of the EntryRitual screen that renders the production `ImprovementCollectionScreen` component with a mock snapshot, bypassing AsyncStorage and network loading. The preview SHALL be available only on web development builds at the `/dev/entry-ritual/:state` URL pattern.

#### Scenario: Developer opens a specific entry ritual state via URL

- **WHEN** the app is running in a web development build
- **AND** the developer opens the URL `/dev/entry-ritual/focus`
- **THEN** the system renders the `ImprovementCollectionScreen` component
- **AND** the component displays the `focus` state as if a daily focus item had been revealed
- **AND** the focus item shows real deck data (title, dica, passos) from the current locale

#### Scenario: Developer opens all supported states

- **WHEN** the developer opens each of the following URL subpaths in a web development build:
  - `/dev/entry-ritual/loading`
  - `/dev/entry-ritual/error`
  - `/dev/entry-ritual/locked`
  - `/dev/entry-ritual/pre-reveal`
  - `/dev/entry-ritual/focus`
  - `/dev/entry-ritual/completion`
  - `/dev/entry-ritual/no-focus`
- **THEN** the system renders the corresponding state with appropriate visual content for each

#### Scenario: Developer navigates between states using a state selector

- **WHEN** the developer is viewing the EntryRitual preview in a web development build
- **AND** the developer taps a different state chip in the preview chrome
- **THEN** the navigation updates to the new state
- **AND** the browser URL updates to reflect the new `/dev/entry-ritual/:state` path
- **AND** the component re-renders in the selected state

### Requirement: EntryRitual preview state selector chrome shows available states

The system SHALL display a preview chrome bar above the EntryRitual screen in preview mode. The chrome SHALL include a horizontal row of state chips and a "DEV" badge.

#### Scenario: Preview chrome appears on preview route

- **WHEN** the system renders the EntryRitual via the `/dev/entry-ritual/:state` URL
- **THEN** the preview chrome is visible at the top of the screen
- **AND** the chrome displays chips for each of the 7 states: loading, error, locked, pre-reveal, focus, completion, no-focus
- **AND** the chip for the currently active state is visually highlighted
- **AND** the chrome displays a "DEV" badge

### Requirement: EntryRitual preview uses mock snapshots with realistic data

The system SHALL provide mock snapshots for each of the 7 states that include realistic EntryRitual data. For states that require a `selectedItem`, the data SHALL be derived from the current locale's decks.

#### Scenario: Mock focus item contains real card data

- **WHEN** the system renders the `/dev/entry-ritual/focus` preview
- **AND** the locale is `pt-BR`
- **THEN** the focus item's `tituloAcao`, `dica`, and `passos` fields contain values from actual deck cards in Portuguese
- **AND** the `deckId` references a valid deck

#### Scenario: Mock completion shows the same item as focus

- **WHEN** the system renders the `/dev/entry-ritual/completion` preview
- **THEN** the completion screen displays the same mock `selectedItem` used in the focus state
- **AND** the archive animation renders with the item's title and dica

### Requirement: EntryRitual with invalid state redirects to default

The system SHALL handle invalid or missing state segments in the preview URL gracefully.

#### Scenario: Invalid state segment

- **WHEN** the developer opens `/dev/entry-ritual/invalid-state`
- **THEN** the system defaults to the `pre-reveal` state preview

#### Scenario: Missing state segment

- **WHEN** the developer opens `/dev/entry-ritual` (without a state subpath)
- **THEN** the system defaults to the `pre-reveal` state preview