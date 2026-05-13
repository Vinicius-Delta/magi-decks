## MODIFIED Requirements

### Requirement: Card screen presents assessment content
The system SHALL present one card at a time from the selected deck in a fixed order. Each unanswered card SHALL display the deck name, card position (e.g., "Card 4 de 12"), and an afirmação. The system SHALL NOT display the full dica or the list of passos before the user responds. The user SHALL advance by marking "Já fiz" or "Preciso melhorar".

#### Scenario: User views an unanswered card
- **WHEN** the user selects a deck
- **THEN** the first unanswered card is shown with deck context, progress, and the current afirmação only

#### Scenario: User answers a card with buttons
- **WHEN** the user taps "Já fiz"
- **THEN** the response is recorded and the next card is displayed with a smooth transition

#### Scenario: User answers a card with swipe
- **WHEN** the user swipes right
- **THEN** the response is recorded as "Já fiz" and the next card is displayed with a smooth transition

- **WHEN** the user swipes left
- **THEN** the response is recorded as "Preciso melhorar" and the next card is displayed with a smooth transition
