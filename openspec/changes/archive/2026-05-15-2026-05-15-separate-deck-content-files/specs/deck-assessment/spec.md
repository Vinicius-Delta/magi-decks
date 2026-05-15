## ADDED Requirements

### Requirement: Deck content is authored from separate source files
The system SHALL support deck content authoring from a dedicated deck-content folder where each deck is defined in its own plain source file. Each deck source file SHALL declare the same runtime content fields used by the assessment experience: `id`, `title`, and `cards`, with each card containing `id`, `affirmacao`, `dica`, `passos`, and `resumoDica`.

#### Scenario: Editor updates an existing deck
- **WHEN** an editor modifies the content of an existing deck source file and regenerates deck data
- **THEN** the app consumes the updated copy without requiring manual edits to the runtime deck registry

#### Scenario: Editor adds a new deck file
- **WHEN** an editor adds a valid new deck source file to the deck-content folder and regenerates deck data
- **THEN** the generated deck output includes the new deck for app consumption without requiring a hand-authored registry entry for that deck

### Requirement: Deck source files are validated before app consumption
The system SHALL validate deck source files during generation before producing runtime deck data. Generation SHALL fail if required fields are missing, if two decks share the same deck ID, or if two cards within the same deck share the same card ID.

#### Scenario: Duplicate deck ID is introduced
- **WHEN** two deck source files declare the same deck ID during generation
- **THEN** generation fails and reports the duplicate deck ID instead of producing runtime output

#### Scenario: Duplicate card ID is introduced within a deck
- **WHEN** a deck source file contains two cards with the same card ID during generation
- **THEN** generation fails and reports the duplicate card ID instead of producing runtime output

#### Scenario: Required field is missing
- **WHEN** a deck source file omits a required deck or card field during generation
- **THEN** generation fails and reports the schema problem instead of producing runtime output
