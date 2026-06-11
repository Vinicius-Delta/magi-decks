## ADDED Requirements

### Requirement: Demo Cards support full-app-style drag answers
The Demo Web Experience SHALL allow users to answer Demo Deck Cards by horizontally dragging the active Card as well as by using the existing decision buttons. Dragging right SHALL commit the Card as already done. Dragging left SHALL commit the Card as flagged-for-improvement. Drag commits SHALL use the same session-only answer flow, result routing, and Sonic Feedback rules as button commits.

#### Scenario: User drags right past the answer threshold
- **WHEN** the user drags the active Demo Deck Card to the right beyond the commit threshold and releases it
- **THEN** the demo records the current Card as already done
- **AND** the demo advances through the same path used by the already-done decision button

#### Scenario: User drags left past the answer threshold
- **WHEN** the user drags the active Demo Deck Card to the left beyond the commit threshold and releases it
- **THEN** the demo records the current Card as flagged-for-improvement
- **AND** the demo advances through the same path used by the flagged-for-improvement decision button

#### Scenario: User releases before the answer threshold
- **WHEN** the user drags the active Demo Deck Card without crossing the commit threshold and releases it
- **THEN** the Card returns to its resting position
- **AND** no answer is recorded
- **AND** the current Card remains active

### Requirement: Demo Card drag feedback matches production Card Screen behavior
The Demo Web Experience SHALL provide full-app-style visual feedback while the active Demo Deck Card is dragged. The feedback SHALL include a grab/grabbing cursor on pointer devices, horizontal card movement, semantic success or warning surface feedback based on drag direction, directional swipe labels, response wave feedback on commit, and restrained enter and exit timing aligned with the production Card Screen. The web demo SHALL NOT add live card rotation because the production web Card Screen does not rotate during drag.

#### Scenario: User drags a Card horizontally
- **WHEN** the user drags the active Demo Deck Card horizontally
- **THEN** the Card follows the horizontal movement
- **AND** the surface feedback trends toward the already-done state on right drag
- **AND** the surface feedback trends toward the flagged-for-improvement state on left drag
- **AND** the matching directional swipe label becomes visible

#### Scenario: User commits a drag answer
- **WHEN** the user releases a drag beyond the commit threshold
- **THEN** the Card shows the same response feedback family as button answers
- **AND** the Card exits in the committed direction before the next Demo Deck Card enters, unless reduced motion is enabled

#### Scenario: User uses a pointer device
- **WHEN** the active Demo Deck Card can be dragged with a pointer
- **THEN** the Card presents a grab cursor at rest
- **AND** the Card presents a grabbing cursor while dragging or committing

### Requirement: Demo Card drag respects reduced motion
The Demo Web Experience SHALL keep drag answering usable when reduced motion is enabled while reducing or removing decorative drag, spring-back, wave, and exit animations.

#### Scenario: Reduced-motion user answers by dragging
- **WHEN** reduced motion is enabled and the user releases a drag beyond the commit threshold
- **THEN** the demo records the answer and advances without decorative fly-out or response-wave motion
- **AND** all content and actions remain available

#### Scenario: Reduced-motion user releases before threshold
- **WHEN** reduced motion is enabled and the user releases a drag before the commit threshold
- **THEN** no answer is recorded
- **AND** the Card remains available in a stable resting state
