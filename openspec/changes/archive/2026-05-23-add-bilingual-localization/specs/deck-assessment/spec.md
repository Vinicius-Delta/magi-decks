## MODIFIED Requirements

### Requirement: Deck assessment supports bilingual content rendering
The system SHALL render deck-assessment interface copy and deck content in the active application locale for supported languages `pt-BR` and `en`. Deck localization SHALL include `title`, `affirmacao`, `dica`, and `passos` while preserving existing deck IDs, card IDs, card order, and diagnostic behavior.

#### Scenario: User starts an assessment in English
- **WHEN** the active locale is `en` and the user opens a deck
- **THEN** the deck title, affirmation text, tip text, guidance steps, and assessment action labels are shown in English
- **AND** answer handling, progress tracking, and review eligibility behave exactly as before

#### Scenario: User switches back to Portuguese
- **WHEN** the active locale is changed to `pt-BR`
- **THEN** deck-assessment copy and content render in Portuguese
- **AND** previously stored answers continue to map to the same deck and card IDs
