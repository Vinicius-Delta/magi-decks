## ADDED Requirements

### Requirement: Home deck cards use progress-based resting tilt
The system SHALL render each `HomeScreen` deck summary card with a resting rotation derived from that deck's saved progress and its position in the Deck Catalog order. Resting tilt magnitude SHALL be proportional to pending work, where `pending work = unanswered cards + cards answered preciso-melhorar`, with both counts weighted equally. The system SHALL use `1.2°` as the maximum resting tilt magnitude for a deck with zero saved answers. When every card in a deck is answered `ja-fiz`, resting tilt for that deck SHALL be `0°`. Decks with only partial `ja-fiz` progress or with one or more `preciso-melhorar` responses SHALL retain proportional resting tilt. Even catalog indexes (`0`, `2`, `4`, …) SHALL lean positive. Odd catalog indexes (`1`, `3`, `5`, …) SHALL lean negative. The rule SHALL apply to hero and overflow deck cards. Resting tilt SHALL remain separate from swipe drag rotation and SHALL NOT change deck open, review, storage, or answer semantics.

#### Scenario: Untouched deck shows maximum resting tilt
- **WHEN** a deck has no saved answers
- **THEN** its Home deck card resting tilt magnitude is `1.2°`
- **AND** even-index decks lean positive
- **AND** odd-index decks lean negative

#### Scenario: Confirmed progress reduces resting tilt
- **WHEN** a deck has some cards answered `ja-fiz` and the remaining cards are unanswered or answered `preciso-melhorar`
- **THEN** its Home deck card resting tilt magnitude equals `1.2° × (pending work / total cards)`
- **AND** the tilt sign follows the deck catalog index rule

#### Scenario: Fully confirmed deck rests flat
- **WHEN** every card in a deck is answered `ja-fiz`
- **THEN** that deck's Home card resting tilt is `0°`
- **AND** existing completed-deck actions and sparkle behavior remain unchanged

#### Scenario: Completed deck with flagged cards keeps partial tilt
- **WHEN** a deck has every card answered
- **AND** at least one saved response is `preciso-melhorar`
- **THEN** its Home deck card resting tilt remains proportional to flagged-card count
- **AND** the deck can still behave as completed for review actions

#### Scenario: Overflow deck follows the same tilt rule
- **WHEN** an overflow deck card renders below the hero deck list
- **THEN** it uses the same pending-work formula and catalog-index sign rule as hero decks

### Requirement: Home deck resting tilt updates respect motion preference
The system SHALL update Home deck resting tilt when saved deck progress changes after the user returns to `HomeScreen`. In normal motion, resting-tilt changes SHALL animate with a restrained spring. When reduced motion is enabled, resting-tilt changes SHALL snap directly to the target angle without spring transition. Existing portfolio decorative gradient breathing on the middle hero deck SHALL remain unchanged.

#### Scenario: User confirms a card and returns to Home
- **WHEN** the user commits `ja-fiz` on a card
- **AND** returns to `HomeScreen` with updated saved progress
- **THEN** that deck's resting tilt updates to the new pending-work value
- **AND** normal motion uses a restrained spring transition

#### Scenario: Reduced motion snaps resting tilt
- **WHEN** reduced motion is enabled
- **AND** Home reloads updated deck progress
- **THEN** each affected deck card resting tilt updates directly to the target angle
- **AND** no spring transition is used for the resting-tilt change

#### Scenario: Portfolio decorative motion remains
- **WHEN** the portfolio hero deck card is visible on Home
- **THEN** its existing decorative gradient breathing motion still runs
- **AND** resting tilt remains driven by pending-work progress
