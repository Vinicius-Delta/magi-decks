## ADDED Requirements

### Requirement: Card screen echoes deck identity with softened palette cues
The system SHALL render `CardScreen` with deck-specific visual cues derived from the selected deck's `HomeScreen` palette. These cues SHALL be softer than the corresponding home deck card treatment and SHALL preserve the card screen's paper-led readability, stacked-card clarity, and existing interaction semantics.

#### Scenario: User opens the Curriculo deck
- **WHEN** the user opens the `curriculo` deck in `CardScreen`
- **THEN** the card presentation includes softened `curriculo`-specific color cues
- **AND** the treatment remains calmer than the `HomeScreen` deck card for `curriculo`
- **AND** the card content remains readable on a paper-led surface

#### Scenario: User opens different decks
- **WHEN** the user opens `portfolio` or `linkedin` in `CardScreen`
- **THEN** each deck renders with its own softened deck-specific visual cues
- **AND** the card screen keeps the same navigation, swipe behavior, and response semantics for every deck

#### Scenario: User responds to a card
- **WHEN** the user views or taps the detached response buttons on `CardScreen`
- **THEN** response button styling continues to communicate semantic action states rather than deck identity
- **AND** the softer deck cues do not replace confirmation or needs-work state colors
