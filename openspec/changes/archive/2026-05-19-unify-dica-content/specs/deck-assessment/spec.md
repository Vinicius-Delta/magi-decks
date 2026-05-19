## MODIFIED Requirements

### Requirement: Deck content is authored from separate source files
The system SHALL support deck content authoring from a dedicated deck-content folder where each deck is defined in its own plain source file. Each deck source file SHALL declare the same runtime content fields used by the assessment experience: `id`, `title`, and `cards`, with each card containing `id`, `affirmacao`, `dica`, and `passos`.

#### Scenario: Editor updates an existing deck
- **WHEN** an editor modifies the content of an existing deck source file and regenerates deck data
- **THEN** the app consumes the updated copy without requiring manual edits to the runtime deck registry

#### Scenario: Editor adds a new deck file
- **WHEN** an editor adds a valid new deck source file to the deck-content folder and regenerates deck data
- **THEN** the generated deck output includes the new deck for app consumption without requiring a hand-authored registry entry for that deck
