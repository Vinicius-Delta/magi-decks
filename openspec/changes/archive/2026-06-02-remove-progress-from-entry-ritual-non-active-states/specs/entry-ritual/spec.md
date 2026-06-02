## ADDED Requirements

### Requirement: Deck progress header visibility

The Entry Ritual SHALL render the multi-segment deck progress header only when the ritual is in the pre-reveal, no-focus, or completion states. The system SHALL hide the progress header during the locked, loading, error, and focus states.

#### Scenario: Progress header is visible during pre-reveal

- **WHEN** the Entry Ritual snapshot status is `pre-reveal`
- **THEN** the deck progress header SHALL be visible

#### Scenario: Progress header is visible during no-focus

- **WHEN** the Entry Ritual snapshot status is `no-focus`
- **THEN** the deck progress header SHALL be visible

#### Scenario: Progress header is visible during completion

- **WHEN** the Entry Ritual snapshot status is `completion`
- **THEN** the deck progress header SHALL be visible

#### Scenario: Progress header is hidden during locked state

- **WHEN** the Entry Ritual snapshot status is `locked`
- **THEN** the deck progress header SHALL NOT be visible

#### Scenario: Progress header is hidden during loading state

- **WHEN** the Entry Ritual is loading data
- **THEN** the deck progress header SHALL NOT be visible

#### Scenario: Progress header is hidden during focus state

- **WHEN** the Entry Ritual snapshot status is `focus`
- **THEN** the deck progress header SHALL NOT be visible

  **Note:** During the cinematic reveal animation (from pre-reveal → focus), the progress header SHALL fade out using the existing `stageExitProgress` animated value over 150ms to avoid a hard cut.