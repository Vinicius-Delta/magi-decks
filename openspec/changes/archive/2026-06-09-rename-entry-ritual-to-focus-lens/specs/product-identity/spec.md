# Delta for product-identity

## MODIFIED Requirements

### Requirement: Product brand is MAGI Decks
The system SHALL use `MAGI Decks` as the canonical product brand in current product documentation, design documentation, app-store screenshot project metadata, and user-facing app identity. The system SHALL preserve canonical domain terms including Assessment Deck, Card ID, Review Summary, Deck Catalog, and Focus Lens.

#### Scenario: Current documentation names the product
- **WHEN** current product, design, architecture, workflow, or handoff documentation describes the product by name
- **THEN** the product name is `MAGI Decks`
- **AND** references to the implementation folder may remain `GapAssessment/`
- **AND** canonical domain terms use `Focus Lens` instead of `Entry Ritual`

#### Scenario: App display identity is shown
- **WHEN** the app display name or store-facing screenshot metadata is inspected
- **THEN** the display brand is `MAGI Decks`
- **AND** no user-facing display name uses `Gap Assessment`

### Requirement: Rename does not alter diagnostic behavior
The system SHALL keep existing deck behavior, navigation behavior, local persistence semantics, and generated deck content unchanged while applying the Focus Lens rename. The rename SHALL update the canonical product term from `Entry Ritual` to `Focus Lens` without changing focus-selection behavior, reminder behavior, or completion behavior.

#### Scenario: Product identity changes are implemented
- **WHEN** the rename is applied
- **THEN** Assessment Deck flows, Review Summary flows, Focus Lens behavior, deck IDs, Card IDs, and generated deck modules retain their existing behavior
- **AND** no Redux, Zustand, backend API, or new runtime dependency is introduced for the rename

### Requirement: Old identity strings are reviewed explicitly
The implementation SHALL verify old identity strings with exact searches and classify any remaining occurrences.

#### Scenario: Rename verification runs
- **WHEN** implementation is complete
- **THEN** exact searches for `Entry Ritual`, `entry-ritual`, `entryRitual`, `Act`, `Agir`, `Gap Assessment`, `GapAssessment`, `gapassessment`, `com.magi.app`, and `MAGI: Decks de diagnóstico` have been reviewed
- **AND** remaining occurrences are either removed, updated, or documented as intentional path, historical, generated-output, or compatibility references
