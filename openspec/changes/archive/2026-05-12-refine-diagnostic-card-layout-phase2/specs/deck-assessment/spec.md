## MODIFIED Requirements

### Requirement: Card screen presents assessment content
The system SHALL present one card at a time from the selected deck in a fixed order. Each card SHALL display the deck name, an explicit text progress indicator in `NN/TT` format, the segmented progress bar, a card position label, a primary assessment prompt, a short supporting explanation, and a compact evidence list. The complete card content SHALL fit above the response buttons without requiring internal scrolling inside the card surface. The user SHALL advance by marking "Ja fiz" or "Preciso melhorar".

#### Scenario: User views a card
- **WHEN** the user selects a deck
- **THEN** the first unanswered card is shown with the required header, prompt, supporting text, evidence list, and response buttons visible as one non-scrolling decision surface

#### Scenario: User sees explicit progress text
- **WHEN** a card is displayed
- **THEN** the header shows the deck name and current progress in `NN/TT` format alongside the segmented progress bar

#### Scenario: User answers a card with buttons
- **WHEN** the user taps "Ja fiz"
- **THEN** the response is recorded and the next card is displayed with a smooth transition

#### Scenario: User answers a card with swipe
- **WHEN** the user swipes right
- **THEN** the response is recorded as "Ja fiz" and the next card is displayed with a smooth transition

- **WHEN** the user swipes left
- **THEN** the response is recorded as "Preciso melhorar" and the next card is displayed with a smooth transition
