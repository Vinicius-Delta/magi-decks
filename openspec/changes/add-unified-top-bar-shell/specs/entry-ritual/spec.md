## ADDED Requirements

### Requirement: Entry Ritual uses the shared top-bar shell
The system SHALL render Entry Ritual surfaces with the shared top-bar shell using contextual navigation on the left slot and utility actions on the right slot, without changing ritual-state eligibility, reveal, lock, reminder, or completion behavior.

#### Scenario: User opens Entry Ritual and returns to Deck Catalog
- **WHEN** the user is on any Entry Ritual state surface and activates the left top-bar slot
- **THEN** the system performs the existing return-to-Deck-Catalog behavior
- **AND** Entry Ritual state logic remains unchanged

#### Scenario: User opens utility actions from Entry Ritual
- **WHEN** the user activates the right top-bar slot in Entry Ritual
- **THEN** the system opens the existing utility actions for tutorial and language
- **AND** current ritual flow data and lock state remain unaffected
