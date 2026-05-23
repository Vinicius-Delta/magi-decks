## MODIFIED Requirements

### Requirement: Review summary copy follows active locale
The system SHALL render review summary headings, status messages, action labels, confirmation copy, error copy, and accessibility labels in the active locale for supported languages `pt-BR` and `en`.

#### Scenario: User completes deck in Portuguese and reviews in English
- **WHEN** the user completes a deck, switches locale to `en`, and opens review
- **THEN** review summary copy is shown in English
- **AND** flagged-item detection and ordering remain unchanged

#### Scenario: Review error state in selected locale
- **WHEN** review data fails to load
- **THEN** the error title, body text, and retry action are shown in the active locale
