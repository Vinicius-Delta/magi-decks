## Purpose
Define the review summary experience that appears after a user completes a deck, including flagged-card review, expandable guidance, return-home behavior, and retake confirmation.
## Requirements
### Requirement: Review screen lists flagged cards
The system SHALL display a review screen containing all cards from the completed deck that were marked "Preciso melhorar". Each item SHALL show the card title and a resumo of the dica.

#### Scenario: User views review after completing deck
- **WHEN** the user finishes the last card of a deck
- **THEN** the review screen displays only the cards marked "Preciso melhorar" in the order they appeared in the deck

#### Scenario: User completes deck with no flagged cards
- **WHEN** the user marks all cards as "JÃƒÆ’Ã‚Â¡ fiz"
- **THEN** the review screen displays an empty state or confirmation message

### Requirement: Review items are expandable
The system SHALL allow the user to tap any item in the review list to expand it and reveal the review-only action steps for that flagged card under a section labeled `Como fazer`. The expanded guidance SHALL keep the full dica available and SHALL include the list of passos for the flagged card. For cards marked "Preciso melhorar", the review summary SHALL remain the canonical place where the actionable passos become fully available after the assessment is complete.

#### Scenario: User expands a review item
- **WHEN** the user taps a collapsed review item
- **THEN** the item expands to show the complete dica and a `Como fazer` section containing all passos

#### Scenario: User collapses a review item
- **WHEN** the user taps an expanded review item
- **THEN** the item collapses back to title and resumo

### Requirement: Navigation returns to home screen
The system SHALL provide a "Voltar ao inÃƒÆ’Ã‚Â­cio" button on the review screen that returns the user to the home screen, where updated progress and completion badges are visible.

#### Scenario: User returns home from review
- **WHEN** the user taps "Voltar ao inÃƒÆ’Ã‚Â­cio"
- **THEN** the app navigates to the home screen and the completed deck shows a completion badge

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

