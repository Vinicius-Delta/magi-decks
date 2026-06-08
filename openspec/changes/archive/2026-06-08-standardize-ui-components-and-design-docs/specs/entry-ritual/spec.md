## ADDED Requirements

### Requirement: Entry Ritual reuses shared production primitives where they match ritual surfaces
The system SHALL render Entry Ritual with shared card, button, segmented progress, and deck theme primitives wherever those primitives match the ritual surface being displayed. Ritual-specific reveal, lock, reminder, focus, and completion behavior SHALL remain owned by Entry Ritual.

#### Scenario: Entry Ritual renders a reusable action or surface
- **WHEN** Entry Ritual renders an action, state card, stacked paper surface, deck progress segment, or focus review card that matches a shared production primitive
- **THEN** the screen uses the shared primitive or a component conforming to its contract
- **AND** Daily Focus Lock, reveal timing, reminder scheduling, completion handling, and no-focus behavior remain unchanged

#### Scenario: Entry Ritual renders a ritual-specific surface
- **WHEN** Entry Ritual renders a facedown card, lock ribbon, cinematic reveal, countdown, or reminder-specific affordance that does not match a shared primitive
- **THEN** the ritual-specific implementation may remain local
- **AND** it still uses shared tokens and deck themes where applicable

### Requirement: Entry Ritual uses centralized deck themes
The system SHALL obtain Entry Ritual deck progress and focus-card deck tinting from the shared deck theme module. Entry Ritual SHALL NOT define a separate production deck theme map for `curriculo`, `portfolio`, or `linkedin`.

#### Scenario: Entry Ritual renders deck progress
- **WHEN** Entry Ritual renders multi-deck progress or a revealed focus card
- **THEN** deck-specific colors come from the shared deck theme source
- **AND** progress calculation and eligible focus selection remain unchanged
