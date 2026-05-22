## ADDED Requirements

### Requirement: Home screen shows live swipe feedback
The system SHALL show visible drag-progress feedback on home deck cards while the user is dragging them to the right. The feedback SHALL scale with drag distance and SHALL become more pronounced as the drag approaches the activation threshold. A successful right-swipe SHALL still trigger the same outcome as tapping the card's primary action for the current deck state.

#### Scenario: Drag feedback appears during a swipe
- **WHEN** the user drags a home deck card to the right
- **THEN** the card SHALL show a live label or accent that reflects the current swipe progress

#### Scenario: Feedback intensifies near activation
- **WHEN** the user drags a home deck card close to the right-swipe activation threshold
- **THEN** the card SHALL visually signal that the swipe is armed or nearly armed

#### Scenario: Cancelled drag returns to rest
- **WHEN** the user releases a home deck card before crossing the activation threshold
- **THEN** the drag feedback SHALL return to its resting state and SHALL NOT change the deck-entry outcome
