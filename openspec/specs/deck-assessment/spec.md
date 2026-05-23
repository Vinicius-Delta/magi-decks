## Purpose

Document the shared layout and title role contract for the deck assessment flow.
## Requirements
### Requirement: Home and card screens use a shared frame contract
The system SHALL render both `HomeScreen` and `CardScreen` using the same shared screen frame contract for outer spacing. The contract SHALL use `SPACING.screen` as the horizontal gutter, SHALL apply shared safe-area-aware vertical framing, and SHALL keep existing card interaction and navigation behavior unchanged.

#### Scenario: User views Home and Card screens in one session
- **WHEN** the user enters Home and then opens a deck to Card
- **THEN** both screens use the same horizontal gutter and vertical safe-area framing contract
- **AND** existing deck open, swipe, and response actions remain unchanged

#### Scenario: User runs the app on web
- **WHEN** Home and Card render on web
- **THEN** both screens follow the same centered foreground content width policy
- **AND** no native-only layout rule is applied to iOS or Android

### Requirement: Home and card screens use shared title roles
The system SHALL render the `HomeScreen` header title and the `CardScreen` deck header title using the shared screen-header title role defined by the app typography system. The system SHALL render the `CardScreen` affirmation using the shared prompt-title role so screen-level titles and prompt-level titles remain consistent across the deck assessment flow.

#### Scenario: User moves from Home into a deck
- **WHEN** the user views `HomeScreen` and then opens a deck in `CardScreen`
- **THEN** the Home header title and Card deck header title use the same shared screen-header title role
- **AND** the Card affirmation uses the shared prompt-title role

### Requirement: Card prompt titles keep compact fallback behavior
The system SHALL preserve compact fallback behavior for long `CardScreen` affirmations when the shared prompt-title role would otherwise exceed the intended line fit for the card layout.

#### Scenario: User opens a card with a long affirmation
- **WHEN** the current card affirmation would exceed the intended line fit at the default prompt-title treatment
- **THEN** the card uses the compact prompt-title fallback
- **AND** the rest of the card interaction and response behavior remains unchanged

