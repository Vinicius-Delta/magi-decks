## MODIFIED Requirements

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
