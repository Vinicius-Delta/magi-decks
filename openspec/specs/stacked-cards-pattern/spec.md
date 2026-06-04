## Requirements

### Requirement: Stacked visual depth simulation
The interface SHALL render exactly two non-interactable decorative card layers behind the primary interaction flashcard to suggest restrained deck depth without affecting gesture controls. These layers SHALL use thinner outlines, softer shadows, and subtler offsets than the active card. The active swipeable card SHALL remain visually dominant and SHALL NOT inherit styling that harms readability or tap clarity.

#### Scenario: Base visual representation
- **WHEN** `CardScreen` renders with a valid card presentation
- **THEN** it renders exactly two decorative background cards behind the main swipeable card using absolute positioning, quiet offsets, thin borders, and soft shadows

#### Scenario: Swiping interactions
- **WHEN** the user interacts with the top card via `PanGesture`
- **THEN** only the active gesture target receives interaction
- **AND** the two decorative layers remain static underneath
