## Purpose
Define the review summary experience that appears after a user completes a deck, including flagged-card review, expandable guidance, return-home behavior, and retake confirmation.
## Requirements
### Requirement: Review screen lists flagged cards
The system SHALL display a review screen containing all cards from the completed deck that were marked "Preciso melhorar". When flagged cards exist, the screen SHALL present them as a stacked review deck in deck order rather than a plain accordion list. The main review heading SHALL use the copy `Revise estes X pontos antes da próxima candidatura.` where `X` is the number of flagged cards. The flagged review state SHALL not show extra helper copy such as `cartões para revisar` or instructional text telling the user to tap cards.

#### Scenario: User views review after completing deck
- **WHEN** the user finishes the last card of a deck
- **THEN** the review screen displays only the cards marked "Preciso melhorar" in the order they appeared in the deck
- **AND** the header sentence includes the flagged-card count

#### Scenario: User completes deck with no flagged cards
- **WHEN** the user marks all cards as "Já fiz"
- **THEN** the review screen displays an empty state or confirmation message

### Requirement: Review items are expandable
The system SHALL allow the user to review flagged items through a stacked deck interaction. The first flagged item SHALL be expanded by default when the review screen first loads. Collapsed items SHALL remain visible as stacked previews. The active review card SHALL visually stack over the previous collapsed card when it is not the first item. The final flagged card SHALL use a shorter collapsed preview only when it is collapsed. Expanding a collapsed item SHALL reveal the review-only action steps for that flagged card under a section labeled `Como fazer`. The expanded guidance SHALL keep the full dica available and SHALL include the list of passos for the flagged card. For cards marked "Preciso melhorar", the review summary SHALL remain the canonical place where the actionable passos become fully available after the assessment is complete.

#### Scenario: User expands a review item
- **WHEN** the user taps a collapsed review item
- **THEN** the item expands to show the complete dica and a `Como fazer` section containing all passos
- **AND** the active item visually overlaps the previous card when the active item is not first
- **AND** the remaining cards stay in their original visual order

#### Scenario: User collapses a review item
- **WHEN** the user taps the title area of an expanded review item
- **THEN** the item collapses back to title and resumo

#### Scenario: Only one review item stays open
- **WHEN** the user expands a different collapsed review item
- **THEN** the newly selected item becomes the only expanded item
- **AND** any previously expanded item collapses

#### Scenario: Fully collapsed deck remains stacked
- **WHEN** the user collapses the currently expanded review item and no review item remains open
- **THEN** the review cards remain visually stacked rather than flattening into a plain list

#### Scenario: Last collapsed review card is shorter
- **WHEN** the final flagged card is collapsed
- **THEN** that final card uses the shorter collapsed preview treatment
- **AND** non-final collapsed cards keep the standard collapsed preview size

### Requirement: Review screen allows stacked review cards with priority cue
The system SHALL allow the user to review flagged items through a stacked deck interaction. The first flagged item SHALL be expanded by default when the review screen first loads. Collapsed items SHALL remain visible as stacked previews. The active review card SHALL visually stack over the previous collapsed card when it is not the first item. The final flagged card SHALL use a shorter collapsed preview only when it is collapsed. Expanding a collapsed item SHALL reveal the review-only action steps for that flagged card under a section labeled `Como fazer`. The expanded guidance SHALL keep the full dica available and SHALL include the list of passos for the flagged card. For cards marked "Preciso melhorar", the review summary SHALL remain the canonical place where the actionable passos become fully available after the assessment is complete. The system SHALL show a single fused priority meta pill on the first flagged review card containing `ITEM 01` and `COMECE POR AQUI`. The priority cue SHALL remain visible whether the first card is expanded or collapsed. The cue SHALL use quiet paper styling so it reads as metadata, not a repeated severity badge.

#### Scenario: First flagged review card keeps its priority cue
- **WHEN** the review screen shows the first flagged card
- **THEN** the card displays the fused `ITEM 01` and `COMECE POR AQUI` meta pill
- **AND** the review card does not rely on a large in-card ghosted item number for orientation

#### Scenario: Collapsed review cards remain stacked
- **WHEN** the review screen shows multiple flagged items
- **THEN** the cards remain visually stacked rather than flattening into a plain list

#### Scenario: Last collapsed review card is shorter
- **WHEN** the final flagged card is collapsed
- **THEN** it uses the shorter collapsed preview treatment

### Requirement: Navigation returns to home screen
The system SHALL provide a "Voltar ao início" button on the review screen that returns the user to the home screen, where updated progress and completion badges are visible.

#### Scenario: User returns home from review
- **WHEN** the user taps "Voltar ao início"
- **THEN** the app navigates to the home screen and the completed deck shows a completion badge

### Requirement: Review screen allows confirmed retake
The system SHALL provide a secondary "Refazer avaliação" action on the review screen for a completed deck. The action region SHALL sit with generous top spacing below the review stack. Activating this action SHALL replace that bottom action region with a visible in-place confirmation flow that works across supported platforms before archiving the previous result and resetting the deck progress. Canceling the confirmation SHALL restore the original retake action, leave the saved result unchanged, and keep the current review summary visible.

#### Scenario: User confirms retake from review
- **WHEN** the user activates "Refazer avaliação" on the review screen
- **THEN** the original retake action is replaced in place by a visible confirmation state
- **AND** the confirmation state shows `Cancelar` and `Refazer`
- **WHEN** the user confirms the visible confirmation prompt
- **THEN** the previous result is archived and the deck progress resets to zero

#### Scenario: User cancels retake from review
- **WHEN** the user activates "Refazer avaliação" on the review screen
- **AND** the in-place confirmation state is visible
- **WHEN** the user cancels the visible confirmation prompt
- **THEN** the original retake action is restored
- **AND** the saved result remains unchanged
- **AND** the review summary stays open

