## MODIFIED Requirements

### Requirement: Card screen presents assessment content
The system SHALL present one card at a time from the selected deck in a fixed order. Each unanswered card SHALL display the deck name, an explicit text progress indicator in `NN/TT` format, the segmented progress bar, a card position label, the current afirmacao, and the supporting dica. The unanswered card screen SHALL NOT display the card's evidence list or `passos`; those action steps SHALL remain reserved for review after completion. The system SHALL preserve the existing warm paper and muted-green visual language while increasing separation between the card label and the affirmation and keeping the dica readable. If the affirmation would otherwise wrap beyond three lines at the default title size, the system SHALL reduce the title size for that card. The user SHALL advance by marking `Precisa melhorar` or `Esta claro`. The `Precisa melhorar` action SHALL appear on a neutral surface with a thin light border and dark text, while `Esta claro` SHALL be the only green-filled primary action. Press feedback SHALL remain subtle, and reduced-motion mode SHALL use instant updates or simple fades only.

#### Scenario: User views an unanswered card
- **WHEN** the user selects a deck and the current affirmation fits within three lines at the default title size
- **THEN** the card is shown with the default affirmation style, increased spacing between the card label and affirmation, the supporting dica, and no evidence/passos section

#### Scenario: User views a card with a long affirmation
- **WHEN** the user selects a deck and the current affirmation would wrap beyond three lines at the default title size
- **THEN** the system renders that affirmation at a reduced title size without changing the card order or card content

#### Scenario: User sees differentiated answer buttons
- **WHEN** an unanswered card is displayed
- **THEN** `Precisa melhorar` appears as a neutral bordered action and `Esta claro` appears as the only green-filled primary action

#### Scenario: User answers a card with buttons
- **WHEN** the user taps `Esta claro` or `Precisa melhorar`
- **THEN** the response is recorded and the next card is displayed with subtle press feedback and no celebratory animation

#### Scenario: User answers a card with swipe
- **WHEN** the user swipes right
- **THEN** the response is recorded as `Esta claro` and the next card is displayed with a smooth transition

- **WHEN** the user swipes left
- **THEN** the response is recorded as `Precisa melhorar` and the next card is displayed with a smooth transition

#### Scenario: Reduced motion is enabled during card response
- **WHEN** reduced motion is enabled and the user responds to a card
- **THEN** the system advances without scale-heavy motion and uses an instant update or a simple fade only
