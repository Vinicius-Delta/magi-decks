## ADDED Requirements

### Requirement: Stacked Visual Depth Simulation
The interface SHALL render un-interactable decorative card layers behind the primary interaction flashcard to simulate a 3D deck depth without impacting gesture controls. 

#### Scenario: Base visual representation
- **WHEN** the `CardScreen` renders with a valid card presentation
- **THEN** it renders `decorativeCardFront` and `decorativeCardBack` scaled and offset with absolute positioning behind the main swipable target.
- **THEN** the main swipeable target receives a `zIndex` to ensure it floats on top of the card stack without clipping.

#### Scenario: Swiping interactions
- **WHEN** the user interacts with the top card via the PanGesture
- **THEN** interactions are exclusively caught by the active gesture target while the depth layers remain static underneath.
