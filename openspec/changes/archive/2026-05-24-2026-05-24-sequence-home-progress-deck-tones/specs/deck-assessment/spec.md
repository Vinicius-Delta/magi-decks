## MODIFIED Requirements

### Requirement: Home screen deck progress rail uses ordered fill with deck-corresponding tones
The system SHALL render one header progress segment per HomeScreen deck and SHALL fill segments strictly left-to-right by ordered progression state, independent of which specific deck was first touched. Each segment SHALL use the corresponding deck color family for its position and SHALL expose two status tones: a stronger tone for completed and a softer tone for current in-progress. Remaining segments SHALL stay neutral/idle.

#### Scenario: User starts a non-first deck before the first deck
- **WHEN** the user records progress in a later deck while earlier ordered decks remain incomplete
- **THEN** header progress segments still reflect ordered left-to-right progression
- **AND** out-of-order deck activity does not light a later segment as completed ahead of earlier ordered segments

#### Scenario: User has completed at least one deck and is progressing to next
- **WHEN** the user has completed `N` ordered deck positions and has started the next position
- **THEN** the first `N` segments render as completed using each segment's corresponding deck strong tone
- **AND** the next segment renders as in-progress using its corresponding deck soft tone
- **AND** remaining segments render neutral/idle
