## MODIFIED Requirements

### Requirement: Review screen allows confirmed retake
The system SHALL provide a secondary "Refazer avaliacao" action on the review screen for a completed deck. Activating this action SHALL replace that bottom action region with a visible in-place confirmation flow that works across supported platforms before archiving the previous result and resetting the deck progress. Canceling the confirmation SHALL restore the original retake action, leave the saved result unchanged, and keep the current review summary visible.

#### Scenario: User confirms retake from review
- **WHEN** the user activates "Refazer avaliacao" on the review screen
- **THEN** the original retake action is replaced in place by a visible confirmation state
- **AND** the confirmation state shows `Cancelar` and `Refazer`
- **WHEN** the user confirms the visible confirmation prompt
- **THEN** the previous result is archived and the deck progress resets to zero

#### Scenario: User cancels retake from review
- **WHEN** the user activates "Refazer avaliacao" on the review screen
- **AND** the in-place confirmation state is visible
- **WHEN** the user cancels the visible confirmation prompt
- **THEN** the original retake action is restored
- **AND** the saved result remains unchanged
- **AND** the review summary stays open
