## Purpose

Top-level navigation between the localized Deck Catalog destination and the localized Improve destination.

## Requirements

### Requirement: Top-level screens show localized Global Navigation
The system SHALL render Global Navigation on top-level screens with exactly two destinations: Deck Catalog and Improve. The Deck Catalog destination label SHALL be localized as `Diagnóstico` for `pt-BR` and `Diagnostic` for `en`. The Improve destination label SHALL be localized as `Melhorar` for `pt-BR` and `Improve` for `en`. The Improve destination SHALL always be visible and SHALL NOT show a flagged-card count or badge.

#### Scenario: User views top-level navigation in Portuguese
- **WHEN** the active locale is `pt-BR`
- **AND** the user views a top-level screen
- **THEN** Global Navigation shows `Diagnóstico`
- **AND** Global Navigation shows `Melhorar`
- **AND** the `Melhorar` destination has no flagged-card count or badge

#### Scenario: User views top-level navigation in English
- **WHEN** the active locale is `en`
- **AND** the user views a top-level screen
- **THEN** Global Navigation shows `Diagnostic`
- **AND** Global Navigation shows `Improve`
- **AND** the `Improve` destination has no flagged-card count or badge

#### Scenario: User opens the Improve destination
- **WHEN** the user activates the Improve destination from Global Navigation
- **THEN** the system opens the Improvement Collection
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
