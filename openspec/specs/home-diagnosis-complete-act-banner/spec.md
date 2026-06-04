# home-diagnosis-complete-act-banner Specification

## Purpose

Define the Home helper shown when all diagnostic decks are complete.

## Requirements

### Requirement: Home shows a completed-diagnosis helper after all decks finish
The system SHALL render a completed-diagnosis helper at the top of the Home deck list when every diagnostic deck is completed. The helper SHALL use the same placement and helper-box visual pattern as the first-run Home helper.

#### Scenario: User completes every deck
- **WHEN** the user opens `HomeScreen`
- **AND** every diagnostic deck is completed in saved progress
- **THEN** the system shows a completed-diagnosis helper above the Home deck list
- **AND** it follows the same helper-box placement and visual treatment as the first-run Home helper

#### Scenario: User still has unfinished decks
- **WHEN** the user opens `HomeScreen`
- **AND** at least one diagnostic deck is not completed
- **THEN** the system does not show the completed-diagnosis helper

### Requirement: Helper copy reflects remaining follow-up work
When the completed-diagnosis helper is shown, the system SHALL choose copy from current saved answers. If any saved answer is still `preciso-melhorar`, the helper SHALL use action-forward copy that directs the user to `Act`. If none remain, the helper SHALL use calmer completed-state copy that does not imply pending follow-up work.

#### Scenario: Completed diagnosis still has flagged follow-up
- **WHEN** the user opens `HomeScreen`
- **AND** every diagnostic deck is completed
- **AND** at least one saved answer is `preciso-melhorar`
- **THEN** the helper uses action-forward copy
- **AND** directs the user to continue in `Act`

#### Scenario: Completed diagnosis has no flagged follow-up
- **WHEN** the user opens `HomeScreen`
- **AND** every diagnostic deck is completed
- **AND** no saved answer remains `preciso-melhorar`
- **THEN** the helper uses calmer completed-state copy
- **AND** does not imply waiting follow-up work

### Requirement: Completed-diagnosis helper opens Act
The completed-diagnosis helper SHALL be one tappable call to action. Activating it from Home SHALL navigate directly to existing `Act`, backed by `EntryRitual`.

#### Scenario: User taps helper
- **WHEN** the completed-diagnosis helper is visible on `HomeScreen`
- **AND** the user activates it
- **THEN** the system opens existing `Act`
- **AND** resolves through existing `EntryRitual` navigation
