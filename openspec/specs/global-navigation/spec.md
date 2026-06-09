## Purpose

Define top-level navigation between localized Deck Catalog and localized Focus Lens.
## Requirements
### Requirement: Top-level screens show localized Global Navigation
The system SHALL render Global Navigation on top-level screens with exactly two destinations: Deck Catalog and Focus Lens. Deck Catalog SHALL stay localized for the active locale. Focus Lens SHALL stay visible as a permanent top-level destination, use the product's localized Focus Lens label (`Focus Lens` in `en`, `Foco` in `pt-BR`), and SHALL NOT show flagged-card count or badge.

#### Scenario: User sees navigation in Portuguese
- **WHEN** active locale is `pt-BR`
- **AND** the user views a top-level screen
- **THEN** Global Navigation shows localized Deck Catalog
- **AND** Global Navigation shows `Foco`
- **AND** Focus Lens shows no flagged-card count or badge

#### Scenario: User sees navigation in English
- **WHEN** active locale is `en`
- **AND** the user views a top-level screen
- **THEN** Global Navigation shows localized Deck Catalog
- **AND** Global Navigation shows `Focus Lens`
- **AND** Focus Lens shows no flagged-card count or badge

#### Scenario: User opens Focus Lens destination
- **WHEN** the user activates Focus Lens from Global Navigation
- **THEN** the system opens Focus Lens flow
- **AND** Global Navigation remains visible

### Requirement: Assessment flow screens omit Global Navigation
The system SHALL NOT render Global Navigation inside an active Assessment Deck screen or a Review Summary screen. Assessment Deck navigation, Card controls, and Review Summary actions SHALL remain separate.

#### Scenario: User answers Cards inside deck
- **WHEN** the user is on active Assessment Deck Card screen
- **THEN** Global Navigation is not visible
- **AND** Card response controls remain available

#### Scenario: User views Review Summary
- **WHEN** the user is on Review Summary
- **THEN** Global Navigation is not visible
- **AND** Review Summary navigation and retake behavior remain available

