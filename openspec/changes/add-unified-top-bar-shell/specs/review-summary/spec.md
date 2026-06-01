## ADDED Requirements

### Requirement: Review uses the shared top-bar shell
The system SHALL render `ReviewScreen` with the shared top-bar shell while preserving current checklist, expand/collapse, retake, and return behaviors.

#### Scenario: User opens review after completing a deck
- **WHEN** the user navigates to `ReviewScreen`
- **THEN** the screen renders the shared top-bar shell with the localized review title centered
- **AND** the left slot performs the existing return behavior
- **AND** review content behavior remains unchanged

#### Scenario: User accesses utility actions from review
- **WHEN** the user activates the right top-bar slot on `ReviewScreen`
- **THEN** the system opens the existing utility actions for tutorial and language
- **AND** retake and checklist interactions remain available
