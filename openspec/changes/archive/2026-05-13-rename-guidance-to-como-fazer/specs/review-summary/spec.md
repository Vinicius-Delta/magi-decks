## MODIFIED Requirements

### Requirement: Review items are expandable
The system SHALL allow the user to tap any item in the review list to expand it and reveal the review-only action steps for that flagged card under a section labeled `Como fazer`. The expanded guidance SHALL keep the full dica available and SHALL include the list of passos for the flagged card. For cards marked "Preciso melhorar", the review summary SHALL remain the canonical place where the actionable passos become fully available after the assessment is complete.

#### Scenario: User expands a review item
- **WHEN** the user taps a collapsed review item
- **THEN** the item expands to show the complete dica and a `Como fazer` section containing all passos

#### Scenario: User collapses a review item
- **WHEN** the user taps an expanded review item
- **THEN** the item collapses back to title and resumo
