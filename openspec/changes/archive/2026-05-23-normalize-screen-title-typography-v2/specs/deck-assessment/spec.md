## MODIFIED Requirements

### Requirement: Home and card screens use shared title roles
The system SHALL render the `HomeScreen` header title and the `CardScreen` deck header title using the shared screen-header title role defined by the app typography system. The system SHALL render the `CardScreen` affirmation using the shared prompt-title role so screen-level titles and prompt-level titles remain consistent across the deck assessment flow.

#### Scenario: User moves from Home into a deck
- **WHEN** the user views `HomeScreen` and then opens a deck in `CardScreen`
- **THEN** the Home header title and Card deck header title use the same shared screen-header title role
- **AND** the Card affirmation uses the shared prompt-title role

### Requirement: Card prompt titles keep compact fallback behavior
The system SHALL preserve compact fallback behavior for long `CardScreen` affirmations when the shared prompt-title role would otherwise exceed the intended line fit for the card layout.

#### Scenario: User opens a card with a long affirmation
- **WHEN** the current card affirmation would exceed the intended line fit at the default prompt-title treatment
- **THEN** the card uses the compact prompt-title fallback
- **AND** the rest of the card interaction and response behavior remains unchanged