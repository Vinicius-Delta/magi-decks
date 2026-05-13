## MODIFIED Requirements

### Requirement: Card screen presents assessment content
The system SHALL present one card at a time from the selected deck in a fixed order. Each card SHALL display the deck name, card position, a diagnostic prompt, an `O QUE OBSERVAR` section, and an `EVIDÊNCIAS` section. The user SHALL advance by marking `Está claro` or `Precisa melhorar`.

#### Scenario: User views a card
- **WHEN** the user selects a deck
- **THEN** the first unanswered card is shown with the required diagnostic prompt, `O QUE OBSERVAR`, `EVIDÊNCIAS`, and answer actions

#### Scenario: User views the portfolio process card
- **WHEN** the user reaches the portfolio card that checks whether a case shows process
- **THEN** the prompt reads `Seu case mostra processo, não só resultado?`
- **THEN** the observation text reads `Quem avalia precisa entender como você pensou, testou, decidiu e ajustou a solução.`
- **THEN** the evidence cues are `Contexto ou pesquisa`, `Alternativas exploradas`, and `Decisões e iterações`

#### Scenario: User answers a card with buttons
- **WHEN** the user taps `Está claro`
- **THEN** the response is recorded and the next card is displayed with a smooth transition

#### Scenario: User answers a card with swipe
- **WHEN** the user swipes right
- **THEN** the response is recorded as the clear/completed verdict and the next card is displayed with a smooth transition

- **WHEN** the user swipes left
- **THEN** the response is recorded as `Precisa melhorar` and the next card is displayed with a smooth transition
