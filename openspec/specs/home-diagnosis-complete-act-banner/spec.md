# home-diagnosis-complete-act-banner Specification

## Purpose
TBD - created by archiving change home-diagnosis-complete-act-banner. Update Purpose after archive.
## Requirements
### Requirement: Home shows a completed-diagnosis helper after all decks are finished
The system SHALL render a completed-diagnosis helper at the top of the Home deck list when every diagnostic deck is completed. The helper SHALL use the same placement and helper-box visual treatment pattern already established by the first-run Home helper.

#### Scenario: User completes every diagnostic deck
- **WHEN** the user opens `HomeScreen`
- **AND** every diagnostic deck is completed in saved progress
- **THEN** the system shows a completed-diagnosis helper above the Home deck list
- **AND** the helper follows the same helper-box placement and visual treatment pattern as the first-run Home helper

#### Scenario: User still has unfinished decks
- **WHEN** the user opens `HomeScreen`
- **AND** at least one diagnostic deck is not completed in saved progress
- **THEN** the system does not show the completed-diagnosis helper

### Requirement: Home helper copy reflects whether follow-up work remains
When the completed-diagnosis helper is shown, the system SHALL choose its copy from current saved diagnostic answers. If at least one saved answer is still marked `preciso-melhorar`, the helper SHALL use action-forward copy that directs the user to `Act`. If no saved answers remain marked `preciso-melhorar`, the helper SHALL use a calmer completed-state message that does not imply pending follow-up work.

#### Scenario: Completed diagnosis still has flagged follow-up items
- **WHEN** the user opens `HomeScreen`
- **AND** every diagnostic deck is completed
- **AND** at least one saved answer is marked `preciso-melhorar`
- **THEN** the completed-diagnosis helper uses action-forward copy
- **AND** the copy directs the user to continue in `Act`

#### Scenario: Completed diagnosis has no flagged follow-up items left
- **WHEN** the user opens `HomeScreen`
- **AND** every diagnostic deck is completed
- **AND** no saved answer remains marked `preciso-melhorar`
- **THEN** the completed-diagnosis helper uses a calmer completed-state message
- **AND** the copy does not imply that follow-up work is waiting

### Requirement: Completed-diagnosis helper opens Act
The completed-diagnosis helper SHALL be tappable as one call to action. Activating it from Home SHALL navigate the user directly to the existing `Act` destination backed by `EntryRitual`.

#### Scenario: User taps the completed-diagnosis helper
- **WHEN** the completed-diagnosis helper is visible on `HomeScreen`
- **AND** the user activates the helper
- **THEN** the system opens the existing `Act` destination
- **AND** the destination resolves through the existing `EntryRitual` navigation path

