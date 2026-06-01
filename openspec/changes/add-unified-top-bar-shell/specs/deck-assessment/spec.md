## ADDED Requirements

### Requirement: Home and Card render the shared top-bar shell
The system SHALL render both `HomeScreen` and `CardScreen` with the shared top-bar shell while preserving their existing navigation, assessment progression, and response semantics.

#### Scenario: User enters Home and opens a deck
- **WHEN** the user views `HomeScreen` and then opens a deck to `CardScreen`
- **THEN** both screens render the shared top-bar shell with centered titles
- **AND** Home keeps a non-interactive left placeholder slot
- **AND** Card keeps the existing back-navigation action in the left slot

#### Scenario: User accesses utility actions from either screen
- **WHEN** the user activates the top-bar right slot on Home or Card
- **THEN** the system opens the existing utility actions for tutorial and language
- **AND** language persistence and deck-assessment behavior remain unchanged
