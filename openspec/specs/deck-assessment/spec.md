## Purpose
Define the assessment deck experience from deck entry through per-card evaluation and deck completion.

## Requirements
### Requirement: Home screen displays available decks
The system SHALL display a home screen showing every first-class deck available in the generated deck catalog, including `Currículo`, `Portfólio`, and `LinkedIn`. Each deck SHALL display its current progress indicator as `{answered}/{total} itens checados` using the real deck card count. Each deck SHALL expose one primary action label based on state: `Começar` for an untouched deck, `Continuar` for a partially answered deck, and `Ver resumo` for a completed deck. A completed deck SHALL reopen the current review summary without changing saved responses, archiving results, or resetting progress. The home screen SHALL NOT expose a retake/reset action. When the user lands on home immediately after first-run onboarding and no deck has any saved answers yet, the screen SHALL show a compact helper block above the deck list explaining how to choose the first deck without forcing a recommendation. The helper SHALL disappear once any deck answer exists.

#### Scenario: User sees deck progress on home screen
- **WHEN** the user opens the app
- **THEN** the home screen displays every available first-class deck with accurate progress indicators using real deck totals

#### Scenario: User starts an untouched deck
- **WHEN** the user activates the primary action on a deck with no saved answers
- **THEN** the app starts that deck and navigates to the card screen

#### Scenario: User continues an in-progress deck
- **WHEN** the user activates the primary action on a partially answered deck
- **THEN** the app navigates to the next unanswered card for that deck

#### Scenario: User reopens review from a completed deck
- **WHEN** the user activates `Ver resumo` on a completed deck
- **THEN** the app opens the review summary for that deck without archiving results or resetting progress

#### Scenario: Completed deck does not expose retake on home
- **WHEN** a deck is completed and displayed on the home screen
- **THEN** the home screen does not show a retake or reset action for that deck

#### Scenario: First-run user returns to home before answering any deck
- **WHEN** the user enters the home screen from the onboarding first-run handoff and no deck answers have been saved yet
- **THEN** the screen shows a compact first-run helper above the deck list
- **AND** the helper explains how to choose the starting deck without hard-recommending a single deck

#### Scenario: First-run helper disappears after progress exists
- **WHEN** any deck already contains at least one saved answer
- **THEN** the home screen does not show the first-run helper block

### Requirement: Card screen presents assessment content
The system SHALL present one card at a time from the selected deck in a fixed order. Each unanswered card SHALL display the deck name centered in the header, a back control at the top left, the segmented progress bar beneath the header row, the current `afirmacao`, and the supporting `dica`. Each unanswered card SHALL present the current card inside a fixed non-scrolling stacked deck layout on the warm neutral background, with a reduced visible height that avoids a large empty lower region while preserving spacious readability. The unanswered card screen SHALL NOT display a large ghosted card number inside the card or the card's evidence list or `passos`; those action steps SHALL remain reserved for review after completion. The system SHALL preserve the warm paper and muted-green visual language while using slightly more visible inactive progress segments, a bold editorial title treatment, and restrained supporting copy. If the affirmation would otherwise wrap beyond three lines at the default title size, the system SHALL reduce the title size for that card. The user SHALL advance by marking `Vou melhorar` or `Confirmo`. The `Vou melhorar` action SHALL appear as a neutral bordered action and `Confirmo` SHALL remain a muted-green filled action with softer emphasis so both responses feel valid in the diagnostic flow. Before the first answer in a deck is saved, the card screen SHALL show a short inline response guide that explains the meaning of each response and then disappears after the first saved answer. Press feedback SHALL remain subtle, and reduced-motion mode SHALL use instant updates or simple fades only.

#### Scenario: User views an unanswered card
- **WHEN** the user selects a deck and the current affirmation fits within three lines at the default title size
- **THEN** the card is shown with the default affirmation style, the supporting `dica`, and no ghosted card number or evidence/passos section

#### Scenario: User opens a brand-new deck
- **WHEN** the user opens a deck with zero saved answers
- **THEN** the card screen shows inline guidance describing what `Confirmo` and `Vou melhorar` mean
- **AND** the guide remains visible until the first answer is saved

#### Scenario: User answers the first card in a deck
- **WHEN** the deck transitions from zero saved answers to at least one saved answer
- **THEN** the inline response guide disappears

### Requirement: Deck completion triggers review summary
The system SHALL detect when all cards in a deck have been answered and SHALL navigate the user to the review summary screen for that deck.

#### Scenario: User completes the last card
- **WHEN** the user answers the final card in a deck
- **THEN** the app navigates to the review summary screen for that deck

### Requirement: Deck content is authored from separate source files
The system SHALL support deck content authoring from a dedicated deck-content folder where each deck is defined in its own plain source file. Each deck source file SHALL declare the same runtime content fields used by the assessment experience: `id`, `title`, and `cards`, with each card containing `id`, `affirmacao`, `dica`, `passos`, and `resumoDica`.

#### Scenario: Editor updates an existing deck
- **WHEN** an editor modifies the content of an existing deck source file and regenerates deck data
- **THEN** the app consumes the updated copy without requiring manual edits to the runtime deck registry

#### Scenario: Editor adds a new deck file
- **WHEN** an editor adds a valid new deck source file to the deck-content folder and regenerates deck data
- **THEN** the generated deck output includes the new deck for app consumption without requiring a hand-authored registry entry for that deck

### Requirement: Deck source files are validated before app consumption
The system SHALL validate deck source files during generation before producing runtime deck data. Generation SHALL fail if required fields are missing, if two decks share the same deck ID, or if two cards within the same deck share the same card ID.

#### Scenario: Duplicate deck ID is introduced
- **WHEN** two deck source files declare the same deck ID during generation
- **THEN** generation fails and reports the duplicate deck ID instead of producing runtime output

#### Scenario: Duplicate card ID is introduced within a deck
- **WHEN** a deck source file contains two cards with the same card ID during generation
- **THEN** generation fails and reports the duplicate card ID instead of producing runtime output

#### Scenario: Required field is missing
- **WHEN** a deck source file omits a required deck or card field during generation
- **THEN** generation fails and reports the schema problem instead of producing runtime output
