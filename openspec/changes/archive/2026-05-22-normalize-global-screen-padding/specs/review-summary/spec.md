## MODIFIED Requirements

### Requirement: Review screen uses the shared frame contract
The system SHALL render `ReviewScreen` using the same shared screen frame contract applied across app surfaces. The contract SHALL use `SPACING.screen` horizontal gutters and shared safe-area-aware vertical framing while preserving existing review expansion, retake confirmation, and navigation actions.

#### Scenario: User opens review after answering a deck
- **WHEN** the user navigates from Card to Review
- **THEN** Review uses the shared horizontal and vertical frame contract
- **AND** review card expansion/collapse and retake actions behave as before

#### Scenario: User returns from review to home
- **WHEN** the user leaves Review for Home
- **THEN** no change is introduced to navigation outcomes by the frame normalization
