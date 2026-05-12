## ADDED Requirements

### Requirement: Review screen allows confirmed retake
The system SHALL provide a secondary "Refazer avaliação" action on the review screen for a completed deck. Activating this action SHALL require user confirmation before archiving the previous result and resetting the deck progress. Canceling the confirmation SHALL leave the saved result unchanged.

#### Scenario: User confirms retake from review
- **WHEN** the user activates "Refazer avaliação" on the review screen and confirms the prompt
- **THEN** the previous result is archived and the deck progress resets to zero

#### Scenario: User cancels retake from review
- **WHEN** the user activates "Refazer avaliação" on the review screen and cancels the prompt
- **THEN** the saved result remains unchanged
