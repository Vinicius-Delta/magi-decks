## MODIFIED Requirements

### Requirement: Review screen allows stacked review cards with priority cue
The system SHALL allow the user to review flagged items through a stacked deck interaction. The first flagged item SHALL be expanded by default when the review screen first loads. Collapsed items SHALL remain visible as stacked previews. The active review card SHALL visually stack over the previous collapsed card when it is not the first item. The final flagged card SHALL use a shorter collapsed preview only when it is collapsed. Expanding a collapsed item SHALL reveal the review-only action steps for that flagged card under a section labeled `Como fazer`. The expanded guidance SHALL keep the full dica available and SHALL include the list of passos for the flagged card. For cards marked "Preciso melhorar", the review summary SHALL remain the canonical place where the actionable passos become fully available after the assessment is complete. The system SHALL show a single fused priority meta pill on the first flagged review card containing `ITEM 01` and `COMECE POR AQUI`. The priority cue SHALL remain visible whether the first card is expanded or collapsed. The cue SHALL use quiet paper styling so it reads as metadata, not a repeated severity badge.

#### Scenario: First flagged review card keeps its priority cue
- **WHEN** the review screen shows the first flagged card
- **THEN** the card displays the fused `ITEM 01` and `COMECE POR AQUI` meta pill
- **AND** the review card does not rely on a large in-card ghosted item number for orientation

#### Scenario: Collapsed review cards remain stacked
- **WHEN** the review screen shows multiple flagged items
- **THEN** the cards remain visually stacked rather than flattening into a plain list

#### Scenario: Last collapsed review card is shorter
- **WHEN** the final flagged card is collapsed
- **THEN** it uses the shorter collapsed preview treatment
