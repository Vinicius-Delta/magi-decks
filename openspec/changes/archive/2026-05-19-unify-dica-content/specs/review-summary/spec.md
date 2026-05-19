## MODIFIED Requirements

### Requirement: Review items are expandable
The system SHALL allow the user to review flagged items through a stacked review deck interaction. The first flagged item SHALL be expanded by default when the review screen first loads. Collapsed items SHALL remain visible as stacked previews. The active review card SHALL visually stack over the previous collapsed card when it is not the first item. The final flagged card SHALL use a shorter collapsed preview only when it is collapsed. Expanding a collapsed item SHALL reveal the review-only action steps for that flagged card under a section labeled `Como fazer`. The expanded guidance SHALL keep the full dica available and SHALL include the list of passos for the flagged card. The collapsed preview for each item SHALL reuse the same `dica` content source rather than a separately authored summary field. For cards marked "Preciso melhorar", the review summary SHALL remain the canonical place where the actionable passos become fully available after the assessment is complete.

#### Scenario: User expands a review item
- **WHEN** the user taps a collapsed review item
- **THEN** the item expands to show the complete dica and a `Como fazer` section containing all passos
- **AND** the active item visually overlaps the previous card when the active item is not first
- **AND** the remaining cards stay in their original visual order

#### Scenario: User collapses a review item
- **WHEN** the user taps the title area of an expanded review item
- **THEN** the item collapses back to title and guidance preview

#### Scenario: Only one review item stays open
- **WHEN** the user expands a different collapsed review item
- **THEN** the newly selected item becomes the only expanded item
- **AND** any previously expanded item collapses

#### Scenario: Fully collapsed deck remains stacked
- **WHEN** the user collapses the currently expanded review item and no review item remains open
- **THEN** the review cards remain visually stacked rather than flattening into a plain list

#### Scenario: Last collapsed review card is shorter
- **WHEN** the final flagged card is collapsed
- **THEN** that final card uses the shorter collapsed preview treatment
- **AND** non-final collapsed cards keep the standard collapsed preview size
