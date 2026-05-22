## MODIFIED Requirements

### Requirement: Home screen displays available decks
The system SHALL display a home screen showing every first-class deck available in the generated deck catalog, including "CurrÃ­culo", "PortfÃ³lio", and "LinkedIn". Each deck SHALL display its current progress indicator as `{answered}/{total} itens checados` using the real deck card count. Each deck SHALL expose one primary action label based on state: "ComeÃ§ar" for an untouched deck, "Continuar" for a partially answered deck, and "Ver resumo" for a completed deck. A completed deck SHALL reopen the current review summary without changing saved responses, archiving results, or resetting progress. The home screen SHALL NOT expose a retake/reset action. The user SHALL be able to activate a home deck card either by tapping it or by swiping it to the right past the interaction threshold. A successful right-swipe SHALL trigger the same outcome as tapping that card's primary action for the current deck state.

#### Scenario: User starts an untouched deck with a right-swipe
- **WHEN** the user swipes a home deck card to the right past the activation threshold and that deck has no saved answers
- **THEN** the app starts that deck and navigates to the card screen

#### Scenario: User continues an in-progress deck with a right-swipe
- **WHEN** the user swipes a home deck card to the right past the activation threshold and that deck is partially answered
- **THEN** the app navigates to the next unanswered card for that deck

#### Scenario: User reopens review from a completed deck with a right-swipe
- **WHEN** the user swipes a completed home deck card to the right past the activation threshold
- **THEN** the app opens the review summary for that deck without archiving results or resetting progress

#### Scenario: Short or cancelled drag does not activate the deck
- **WHEN** the user drags a home deck card without crossing the right-swipe activation threshold
- **THEN** the card returns to rest and no navigation or deck-start side effect occurs
