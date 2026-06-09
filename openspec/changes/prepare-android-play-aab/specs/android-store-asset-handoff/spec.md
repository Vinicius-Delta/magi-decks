## ADDED Requirements

### Requirement: Store listing handoff
The system SHALL provide a Google Play store listing handoff for MAGI Decks that uses current product terminology and does not imply out-of-scope services.

#### Scenario: Listing copy matches product scope
- **WHEN** store listing copy is prepared
- **THEN** it describes Assessment Decks, Review Summary, Focus Lens, and local-only progress without claiming coaching, AI writing, accounts, cloud sync, analytics, monetization, or job tracking

#### Scenario: Listing handoff is incomplete
- **WHEN** required Play listing fields are missing or unreviewed
- **THEN** the Play release checklist remains incomplete

### Requirement: Final Android screenshot handoff
The system SHALL verify final Android phone screenshots for Play listing or mark final native screenshot capture as an explicit manual release task.

#### Scenario: Native screenshots are final
- **WHEN** screenshots are marked ready for Play listing
- **THEN** they are verified as accurate Android phone captures for supported locales and match current app behavior

#### Scenario: Existing screenshots are not verified as native
- **WHEN** existing screenshot assets may be web captures or otherwise unverified
- **THEN** the release handoff marks final native Android screenshots as remaining work before production submission

### Requirement: Asset completeness check
The system SHALL define a completeness check for Play listing assets before production submission.

#### Scenario: Assets are complete
- **WHEN** Play release handoff is prepared
- **THEN** app icon, feature/listing imagery if required, locale coverage, screenshot count, screenshot dimensions, and final asset paths are documented

#### Scenario: Asset gap exists
- **WHEN** a required Play asset is missing, stale, or unverified
- **THEN** the Play release checklist identifies the gap and blocks production submission until resolved or explicitly accepted as manual handoff work
