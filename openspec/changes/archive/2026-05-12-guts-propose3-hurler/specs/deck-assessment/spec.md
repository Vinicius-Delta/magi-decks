## MODIFIED Requirements

### Requirement: Home screen displays available decks
The system SHALL display a home screen showing two decks: "Currículo" and "Portfólio". Each deck SHALL display its current progress indicator (e.g., "5/12 verificados") and a completion badge if fully assessed. A completed deck SHALL expose a non-destructive review action that reopens the current review summary without changing saved responses, and a separate retake action that archives the previous result and resets progress only after user confirmation.

#### Scenario: User sees deck progress on home screen
- **WHEN** the user opens the app
- **THEN** the home screen displays both decks with accurate progress indicators

#### Scenario: User reopens review from a completed deck
- **WHEN** the user activates the review action on a completed deck
- **THEN** the app opens the review summary for that deck without archiving results or resetting progress

#### Scenario: User retakes a completed deck
- **WHEN** the user activates the retake action on a completed deck and confirms the prompt
- **THEN** the previous result is archived and the deck progress resets to zero
