## ADDED Requirements

### Requirement: Deck assessment screens use shared buttons and cards
The system SHALL render Home and Card production surfaces using the shared button and card component vocabulary. Home deck summaries SHALL use the shared deck summary card role. Card assessment prompts SHALL use the shared stacked paper card, diagnostic prompt card, segmented progress, and decision action components while preserving existing assessment behavior.

#### Scenario: User opens a deck from Home
- **WHEN** the user views Home and opens an assessment deck
- **THEN** the Home deck card is rendered through the shared deck summary card role
- **AND** the Card screen prompt is rendered through shared stacked paper and diagnostic prompt components
- **AND** existing deck open, response, progress, storage, and navigation behavior remains unchanged

#### Scenario: User answers a card
- **WHEN** the user taps `Ja fiz` or `Preciso melhorar` on Card
- **THEN** the response actions are rendered through the shared decision button variants
- **AND** the response continues to save and advance with the existing behavior

### Requirement: Deck assessment uses centralized deck themes
The system SHALL obtain deck identity colors for Home and Card from the shared deck theme module. Home and Card SHALL NOT define separate production maps for `curriculo`, `portfolio`, or `linkedin` deck colors.

#### Scenario: User opens different decks
- **WHEN** the user opens `curriculo`, `portfolio`, or `linkedin`
- **THEN** Home and Card obtain deck-specific surface, border, muted, and accent values from the same shared deck theme source
- **AND** semantic response colors continue to represent answer states rather than deck identity

### Requirement: Deck assessment local styles are limited to behavior and composition
The system SHALL keep Home and Card screen-local styles limited to layout placement, animation-specific values, and screen-specific composition that cannot be represented by shared UI components.

#### Scenario: Implementation reviews Home and Card styles
- **WHEN** production Home or Card styles are inspected
- **THEN** repeated button skins, card shells, progress segment styles, back icon button styles, and deck theme maps are not defined locally
- **AND** screen-specific animation and gesture styles may remain local
