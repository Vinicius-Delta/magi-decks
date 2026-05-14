## MODIFIED Requirements

### Requirement: Stacked Visual Depth Simulation
The interface SHALL render exactly two un-interactable decorative card layers behind the primary interaction flashcard to simulate restrained deck depth without impacting gesture controls. These background layers SHALL use thinner outlines, softer shadows, and subtler offsets than the active card so the metaphor remains visible without competing for attention. The active swipeable card SHALL remain visually dominant above the stack and SHALL not clip or inherit the decorative layers' styling in a way that reduces readability or tap clarity.

#### Scenario: Base visual representation
- **WHEN** the `CardScreen` renders with a valid card presentation
- **THEN** it renders exactly two decorative background cards behind the main swipeable card using absolute positioning, quiet offsets, thin borders, and soft shadow treatment

#### Scenario: Swiping interactions
- **WHEN** the user interacts with the top card via the PanGesture
- **THEN** interactions are exclusively caught by the active gesture target while the two decorative depth layers remain static underneath
