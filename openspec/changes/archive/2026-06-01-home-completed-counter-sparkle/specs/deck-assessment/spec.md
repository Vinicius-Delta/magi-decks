## ADDED Requirements

### Requirement: HomeScreen completed deck counters show a completion sparkle
The system SHALL render a decorative completion sparkle inside the `HomeScreen` deck counter pill when a deck is completed. The sparkle SHALL appear immediately to the right of the localized `answered/total` counter text, SHALL render on both hero deck cards and overflow deck cards, and SHALL NOT appear for incomplete decks. The sparkle treatment SHALL remain decorative only and SHALL NOT change deck actions, progress calculation, navigation, or copy.

#### Scenario: Completed hero deck shows sparkle
- **WHEN** a hero deck card on `HomeScreen` has `answered` equal to `total`
- **THEN** its counter pill shows the completed `answered/total` value with a decorative sparkle on the right side
- **AND** the deck keeps its existing completed card actions and accessibility semantics

#### Scenario: Completed overflow deck shows sparkle
- **WHEN** an overflow deck card on `HomeScreen` has `answered` equal to `total`
- **THEN** its smaller counter pill shows the completed `answered/total` value with the same decorative sparkle on the right side
- **AND** incomplete overflow deck counters continue to render without a sparkle

#### Scenario: Reduced motion keeps sparkle static
- **WHEN** reduced motion is enabled and a HomeScreen deck is completed
- **THEN** the completed counter still shows the decorative sparkle
- **AND** the sparkle renders without looping motion
