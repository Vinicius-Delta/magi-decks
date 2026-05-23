## Purpose

Document the shared layout and title role contract for the review screen.
## Requirements
### Requirement: Review screen uses the shared frame contract
The system SHALL render `ReviewScreen` using the same shared screen frame contract applied across app surfaces. The contract SHALL use `SPACING.screen` horizontal gutters and shared safe-area-aware vertical framing while preserving existing review expansion, retake confirmation, and navigation actions.

#### Scenario: User opens review after answering a deck
- **WHEN** the user navigates from Card to Review
- **THEN** Review uses the shared horizontal and vertical frame contract
- **AND** review card expansion/collapse and retake actions behave as before

#### Scenario: User returns from review to home
- **WHEN** the user leaves Review for Home
- **THEN** no change is introduced to navigation outcomes by the frame normalization

### Requirement: Review heading uses the shared screen header title role
The system SHALL render the `ReviewScreen` heading using the shared screen-header title role defined by the app typography system so the review surface aligns with the screen-level title treatment used elsewhere in the assessment flow.

#### Scenario: User completes a deck and opens review
- **WHEN** the user navigates from `CardScreen` to `ReviewScreen`
- **THEN** the review heading uses the shared screen-header title role
- **AND** the existing review expansion, retake, and navigation behavior remain unchanged

