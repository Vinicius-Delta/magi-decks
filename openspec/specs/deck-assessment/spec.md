## ADDED Requirements

### Requirement: Home screen displays available decks
The system SHALL display a home screen showing two decks: "CurrÃ­culo" and "PortfÃ³lio". Each deck SHALL display its current progress indicator (e.g., "5/12 verificados") and a completion badge if fully assessed. A completed deck SHALL expose a non-destructive review action that reopens the current review summary without changing saved responses, and a separate retake action that archives the previous result and resets progress only after user confirmation.

#### Scenario: User sees deck progress on home screen
- **WHEN** the user opens the app
- **THEN** the home screen displays both decks with accurate progress indicators

#### Scenario: User reopens review from a completed deck
- **WHEN** the user activates the review action on a completed deck
- **THEN** the app opens the review summary for that deck without archiving results or resetting progress

#### Scenario: User retakes a completed deck
- **WHEN** the user activates the retake action on a completed deck and confirms the prompt
- **THEN** the previous result is archived and the deck progress resets to zero

### Requirement: Card screen presents assessment content
The system SHALL present one card at a time from the selected deck in a fixed order. Each card SHALL display the deck name, card position (e.g., "Card 4 de 12"), an afirmaÃ§Ã£o, a dica, and a list of passos. The user SHALL advance by marking "JÃ¡ fiz" or "Preciso melhorar".

#### Scenario: User views a card
- **WHEN** the user selects a deck
- **THEN** the first unanswered card is shown with all required content sections

#### Scenario: User answers a card with buttons
- **WHEN** the user taps "JÃ¡ fiz"
- **THEN** the response is recorded and the next card is displayed with a smooth transition

#### Scenario: User answers a card with swipe
- **WHEN** the user swipes right
- **THEN** the response is recorded as "JÃ¡ fiz" and the next card is displayed with a smooth transition

- **WHEN** the user swipes left
- **THEN** the response is recorded as "Preciso melhorar" and the next card is displayed with a smooth transition

### Requirement: Deck completion triggers review summary
The system SHALL detect when all cards in a deck have been answered and SHALL navigate the user to the review summary screen for that deck.

#### Scenario: User completes the last card
- **WHEN** the user answers the final card in a deck
- **THEN** the app navigates to the review summary screen for that deck
