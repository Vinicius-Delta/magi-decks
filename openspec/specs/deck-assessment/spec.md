## Purpose
Define the assessment deck experience from deck entry through per-card evaluation and deck completion.

## Requirements

### Requirement: Home screen displays available decks
The system SHALL display a home screen showing two decks: "Currículo" and "Portfólio". Each deck SHALL display its current progress indicator as `{answered}/{total} itens checados` using the real deck card count. Each deck SHALL expose one primary action label based on state: "Começar" for an untouched deck, "Continuar" for a partially answered deck, and "Ver resumo" for a completed deck. A completed deck SHALL reopen the current review summary without changing saved responses, archiving results, or resetting progress. The home screen SHALL NOT expose a retake/reset action.

#### Scenario: User sees deck progress on home screen
- **WHEN** the user opens the app
- **THEN** the home screen displays "Currículo" and "Portfólio" with accurate progress indicators using real deck totals

#### Scenario: User starts an untouched deck
- **WHEN** the user activates the primary action on a deck with no saved answers
- **THEN** the app starts that deck and navigates to the card screen

#### Scenario: User continues an in-progress deck
- **WHEN** the user activates the primary action on a partially answered deck
- **THEN** the app navigates to the next unanswered card for that deck

#### Scenario: User reopens review from a completed deck
- **WHEN** the user activates "Ver resumo" on a completed deck
- **THEN** the app opens the review summary for that deck without archiving results or resetting progress

#### Scenario: Completed deck does not expose retake on home
- **WHEN** a deck is completed and displayed on the home screen
- **THEN** the home screen does not show a retake or reset action for that deck

### Requirement: Card screen presents assessment content
The system SHALL present one card at a time from the selected deck in a fixed order. Each unanswered card SHALL display the deck name centered in the header, the back arrow at the top left, the segmented progress bar beneath the header row, the current afirmacao, and the supporting dica. Each unanswered card SHALL present the current card inside a fixed non-scrolling stacked deck layout on the warm neutral background, with a reduced visible height that avoids a large empty lower region while preserving spacious readability. The active card SHALL use a large ghosted card number inside the card as the card-position treatment rather than a separate visible `NN/TT` label. The unanswered card screen SHALL NOT display the card's evidence list or `passos`; those action steps SHALL remain reserved for review after completion. The system SHALL preserve the warm paper and muted-green visual language while using slightly more visible inactive progress segments, a bold editorial title treatment, and restrained supporting copy. If the affirmation would otherwise wrap beyond three lines at the default title size, the system SHALL reduce the title size for that card. The user SHALL advance by marking `Precisa melhorar` or `Está claro`. The `Precisa melhorar` action SHALL appear as a neutral bordered action and `Está claro` SHALL remain a muted-green filled action with softer emphasis so both responses feel valid in the diagnostic flow. Press feedback SHALL remain subtle, and reduced-motion mode SHALL use instant updates or simple fades only.

#### Scenario: User views an unanswered card
- **WHEN** the user selects a deck and the current affirmation fits within three lines at the default title size
- **THEN** the card is shown with the default affirmation style, the large ghosted card number, the supporting dica, and no evidence/passos section

#### Scenario: User views a card with a long affirmation
- **WHEN** the user selects a deck and the current affirmation would wrap beyond three lines at the default title size
- **THEN** the system renders that affirmation at a reduced title size without changing the card order or card content

#### Scenario: User sees differentiated answer buttons
- **WHEN** an unanswered card is displayed
- **THEN** `Precisa melhorar` appears as a neutral bordered action and `Está claro` appears as a softer muted-green filled action

#### Scenario: User answers a card with buttons
- **WHEN** the user taps `Está claro` or `Precisa melhorar`
- **THEN** the response is recorded and the next card is displayed with subtle press feedback and no celebratory animation

#### Scenario: User answers a card with swipe
- **WHEN** the user swipes right
- **THEN** the response is recorded as `Está claro` and the next card is displayed with a smooth transition

- **WHEN** the user swipes left
- **THEN** the response is recorded as `Precisa melhorar` and the next card is displayed with a smooth transition

#### Scenario: Reduced motion is enabled during card response
- **WHEN** reduced motion is enabled and the user responds to a card
- **THEN** the system advances without scale-heavy motion and uses an instant update or a simple fade only

### Requirement: Deck completion triggers review summary
The system SHALL detect when all cards in a deck have been answered and SHALL navigate the user to the review summary screen for that deck.

#### Scenario: User completes the last card
- **WHEN** the user answers the final card in a deck
- **THEN** the app navigates to the review summary screen for that deck
