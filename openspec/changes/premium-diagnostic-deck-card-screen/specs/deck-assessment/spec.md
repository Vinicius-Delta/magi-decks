## MODIFIED Requirements

### Requirement: Card screen presents assessment content
The system SHALL present one card at a time from the selected deck in a fixed order. Each unanswered card SHALL display the deck name centered in the header, an explicit text progress indicator in `NN/TT` format at the top right, the back arrow at the top left, and the segmented progress bar beneath the header row with slightly visible inactive segments that remain visually subtle. Each unanswered card SHALL present the current card inside a fixed non-scrolling stacked deck layout on the warm neutral background, with the active card reduced in visible height enough to avoid a large empty lower region while preserving spacious readability. The active card SHALL keep the existing card position label, the current afirmacao, and the supporting dica exactly as written, with deliberate vertical spacing that uses approximately 24px top padding, clearer separation between label, title, and paragraph, and no excessive empty space below the paragraph. The unanswered card screen SHALL NOT display the card's evidence list or `passos`; those action steps SHALL remain reserved for review after completion. If the affirmation would otherwise wrap beyond three lines at the default title size, the system SHALL reduce the title size for that card. The user SHALL advance by marking `Precisa melhorar` or `Está claro`. The `Precisa melhorar` action SHALL appear as a light neutral bordered button, and `Está claro` SHALL remain a muted-green filled action with a softer, less dominant emphasis than before so both actions feel valid in the diagnostic flow. The two response buttons SHALL remain detached from the card, appear approximately 16-20px below the stacked deck, keep a comfortable tap height around 52-56px, and preserve a 12px gap between them. Press feedback SHALL remain subtle, and reduced-motion mode SHALL use instant updates or simple fades only.

#### Scenario: User views an unanswered card
- **WHEN** the user selects a deck and the current affirmation fits within three lines at the default title size
- **THEN** the card is shown with the default affirmation style, deliberate spacing between the card label, affirmation, and supporting paragraph, a reduced card height without excess bottom whitespace, and no evidence or `passos` section

#### Scenario: User views a card with a long affirmation
- **WHEN** the user selects a deck and the current affirmation would wrap beyond three lines at the default title size
- **THEN** the system renders that affirmation at a reduced title size without changing the card order, card content, or non-scrolling fixed-card layout

#### Scenario: User sees differentiated answer buttons
- **WHEN** an unanswered card is displayed
- **THEN** `Precisa melhorar` appears as a neutral bordered action and `Está claro` appears as a softer muted-green filled action without overpowering the alternate response

#### Scenario: User sees balanced deck spacing
- **WHEN** an unanswered card is displayed
- **THEN** the segmented progress bar sits below the header row with added breathing room, and the detached response buttons sit close to the stacked deck with a gap of about 16-20px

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
