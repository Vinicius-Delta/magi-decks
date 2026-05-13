## MODIFIED Requirements

### Requirement: Review items are expandable
The system SHALL allow the user to tap any item in the review list to expand it and reveal the full dica and the list of passos for that flagged card. For cards marked "Preciso melhorar", the review summary SHALL remain the canonical place where the deferred guidance becomes fully available after the assessment is complete.

#### Scenario: User expands a review item
- **WHEN** the user taps a collapsed review item
- **THEN** the item expands to show the complete dica and all passos

#### Scenario: User collapses a review item
- **WHEN** the user taps an expanded review item
- **THEN** the item collapses back to title and resumo
