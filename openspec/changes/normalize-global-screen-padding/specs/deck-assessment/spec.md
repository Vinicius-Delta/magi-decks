## MODIFIED Requirements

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
