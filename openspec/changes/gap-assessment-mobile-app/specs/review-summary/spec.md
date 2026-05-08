## ADDED Requirements

### Requirement: Review screen lists flagged cards
The system SHALL display a review screen containing all cards from the completed deck that were marked "Preciso melhorar". Each item SHALL show the card title and a resumo of the dica.

#### Scenario: User views review after completing deck
- **WHEN** the user finishes the last card of a deck
- **THEN** the review screen displays only the cards marked "Preciso melhorar" in the order they appeared in the deck

#### Scenario: User completes deck with no flagged cards
- **WHEN** the user marks all cards as "Já fiz"
- **THEN** the review screen displays an empty state or confirmation message

### Requirement: Review items are expandable
The system SHALL allow the user to tap any item in the review list to expand it and reveal the full dica and the list of passos.

#### Scenario: User expands a review item
- **WHEN** the user taps a collapsed review item
- **THEN** the item expands to show the complete dica and all passos

#### Scenario: User collapses a review item
- **WHEN** the user taps an expanded review item
- **THEN** the item collapses back to title and resumo

### Requirement: Navigation returns to home screen
The system SHALL provide a "Voltar ao início" button on the review screen that returns the user to the home screen, where updated progress and completion badges are visible.

#### Scenario: User returns home from review
- **WHEN** the user taps "Voltar ao início"
- **THEN** the app navigates to the home screen and the completed deck shows a completion badge
