## Purpose

Top-level navigation between the localized Deck Catalog destination and the localized Entry Ritual destination.
## Requirements
### Requirement: Top-level screens show localized Global Navigation
The system SHALL render Global Navigation on top-level screens with exactly two destinations: Deck Catalog and Entry Ritual. The Deck Catalog destination SHALL remain localized for the active locale. The Entry Ritual destination SHALL remain visible as a permanent top-level destination, SHALL use the product’s localized Entry Ritual label, and SHALL NOT show a flagged-card count or badge.

#### Scenario: User views top-level navigation in Portuguese
- **WHEN** the active locale is `pt-BR`
- **AND** the user views a top-level screen
- **THEN** Global Navigation shows the localized Deck Catalog destination
- **AND** Global Navigation shows the localized Entry Ritual destination
- **AND** the Entry Ritual destination has no flagged-card count or badge

#### Scenario: User views top-level navigation in English
- **WHEN** the active locale is `en`
- **AND** the user views a top-level screen
- **THEN** Global Navigation shows the localized Deck Catalog destination
- **AND** Global Navigation shows the localized Entry Ritual destination
- **AND** the Entry Ritual destination has no flagged-card count or badge

#### Scenario: User opens the Entry Ritual destination
- **WHEN** the user activates the Entry Ritual destination from Global Navigation
- **THEN** the system opens the Entry Ritual flow
- **AND** Global Navigation remains visible

### Requirement: Assessment flow screens omit Global Navigation
The system SHALL NOT render Global Navigation inside an active Assessment Deck screen or inside a Review Summary screen. Assessment Deck navigation, Card response controls, and Review Summary actions SHALL remain separate from Global Navigation.

#### Scenario: User answers Cards inside an Assessment Deck
- **WHEN** the user is on the active Assessment Deck Card screen
- **THEN** Global Navigation is not visible
- **AND** Card response controls remain available

#### Scenario: User views a Review Summary
- **WHEN** the user is on a Review Summary screen
- **THEN** Global Navigation is not visible
- **AND** Review Summary navigation and retake behavior remain available

