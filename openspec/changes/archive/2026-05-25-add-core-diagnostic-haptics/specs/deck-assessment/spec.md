## ADDED Requirements

### Requirement: Native deck assessment transitions provide committed haptic feedback
The system SHALL provide soft native haptic feedback on iOS and Android for committed core diagnostic transitions. These haptics SHALL mirror the diagnostic feedback semantics already used by the product: `deck-start` when the app commits to opening or resuming an assessment deck, `answer-confirm` when evidence is committed as present, `answer-flag` when evidence is committed for review, and `deck-complete` when the final card response is committed and the app transitions to Review. Haptics SHALL NOT fire on web, drag progress, hover, scroll, decorative animation, press-down alone, or cancelled gestures. Reduced-motion preference SHALL NOT disable these committed haptics by itself.

#### Scenario: User opens a deck on native
- **WHEN** the user taps a deck card or completes a right-swipe that commits deck entry on iOS or Android
- **THEN** the app fires one soft `deck-start` haptic when deck entry or resume is committed
- **AND** no haptic fires during the drag itself or before the deck-open decision is committed

#### Scenario: User commits a card answer on native
- **WHEN** the user commits `Ja fiz` or `Preciso melhorar` for the current card on iOS or Android
- **THEN** the app fires one soft `answer-confirm` or `answer-flag` haptic after the response commit succeeds
- **AND** the response continues to advance the assessment with the existing navigation and storage behavior

#### Scenario: User completes the final card on native
- **WHEN** the user commits the final remaining card response on iOS or Android
- **THEN** the app fires one soft `deck-complete` haptic when the final response commit completes and the app transitions to Review
- **AND** the completion haptic fires only once for that completion transition

#### Scenario: User explores without committing or uses web
- **WHEN** the user drags without crossing the activation threshold, cancels a gesture, presses without a successful commit, or uses the web app
- **THEN** the app does not fire a diagnostic haptic
