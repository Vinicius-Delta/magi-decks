## MODIFIED Requirements

### Requirement: Home and card screens use shared title roles
The system SHALL render the `HomeScreen` header title and the `CardScreen` deck header title using the shared screen-header title role defined by the app typography system. The system SHALL render the `CardScreen` card title using the shared prompt-title role, and that `CardScreen` title SHALL use the card's localized interrogative assessment variant rather than any action-oriented surface variant.

#### Scenario: User moves from Home into a deck
- **WHEN** the user views `HomeScreen` and then opens a deck in `CardScreen`
- **THEN** the Home header title and Card deck header title use the same shared screen-header title role
- **AND** the Card card title uses the shared prompt-title role
- **AND** the Card card title is shown in the localized interrogative assessment form

### Requirement: Deck assessment supports bilingual content rendering
The system SHALL render deck-assessment interface copy and deck content in the active application locale for supported languages `pt-BR` and `en`. Deck localization SHALL include `title`, an interrogative card-title variant for assessment, an imperative card-title variant for follow-up surfaces, `dica`, and `passos` while preserving existing deck IDs, card IDs, card order, and diagnostic behavior.

#### Scenario: User starts an assessment in English
- **WHEN** the active locale is `en` and the user opens a deck
- **THEN** the deck title, interrogative card title, tip text, guidance steps, and assessment action labels are shown in English
- **AND** the imperative variant for that same card is also available in English for derived follow-up surfaces
- **AND** answer handling, progress tracking, and review eligibility behave exactly as before

#### Scenario: User switches back to Portuguese
- **WHEN** the active locale is changed to `pt-BR`
- **THEN** deck-assessment copy and both localized card-title variants render in Portuguese
- **AND** previously stored answers continue to map to the same deck and card IDs
