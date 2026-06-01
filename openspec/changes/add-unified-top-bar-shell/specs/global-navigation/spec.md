## ADDED Requirements

### Requirement: Global Navigation coexists with the top-bar shell on top-level screens
The system SHALL keep Global Navigation semantics unchanged while allowing the shared top-bar shell to be present on top-level screens.

#### Scenario: User views Home with top-level navigation
- **WHEN** the user views `HomeScreen`
- **THEN** Global Navigation still shows exactly Deck Catalog and Entry Ritual destinations
- **AND** the shared top-bar shell is visible independently of destination semantics

#### Scenario: User views Card or Review
- **WHEN** the user is on `CardScreen` or `ReviewScreen`
- **THEN** Global Navigation remains hidden
- **AND** the shared top-bar shell remains available for contextual left/right actions
