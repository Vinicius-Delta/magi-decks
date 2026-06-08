## Purpose

Define development-only web preview routes for legacy and experimental UI, hidden from production navigation.

## Requirements

### Requirement: Legacy Improve masonry preview stays available on web dev
The system SHALL keep the legacy Improve masonry implementation available on web development builds at `/dev/masonry-tile`. This preview is for comparison only and SHALL NOT replace production Deck Catalog or Entry Ritual.

#### Scenario: Developer opens legacy masonry preview
- **WHEN** the app runs in a web development build
- **AND** the developer opens `/dev/masonry-tile`
- **THEN** the system opens the legacy Improve masonry preview
- **AND** it uses legacy masonry presentation, not production Entry Ritual

### Requirement: Legacy masonry preview stays hidden from production navigation
The system SHALL NOT expose the legacy masonry preview through product navigation, production builds, or native builds.

#### Scenario: User navigates product UI
- **WHEN** the user navigates top-level product screens
- **THEN** the system shows no nav item, menu action, or button for legacy masonry preview

#### Scenario: App runs outside web dev mode
- **WHEN** the app runs in production or on native
- **THEN** `/dev/masonry-tile` is unavailable

### Requirement: Review layout exploration preview stays available on web dev
The system SHALL keep the Review layout exploration hub available on web development builds at `/dev/review-layouts`. This preview is for comparison only and SHALL NOT replace production `ReviewScreen` or expose layout variants through product navigation.

#### Scenario: Developer opens review layout preview
- **WHEN** the app runs in a web development build
- **AND** the developer opens `/dev/review-layouts`
- **THEN** the system opens the review layout preview hub
- **AND** the hub allows switching between five review layout prototypes without changing the URL

### Requirement: Review layout preview stays hidden from production navigation
The system SHALL NOT expose review layout preview through product navigation, production builds, or native builds.

#### Scenario: User navigates product UI for review layouts
- **WHEN** the user navigates top-level product screens
- **THEN** the system shows no nav item, menu action, or button for review layout preview

#### Scenario: App runs outside web dev mode for review layouts
- **WHEN** the app runs in production or on native
- **THEN** `/dev/review-layouts` is unavailable

### Requirement: EntryRitual state preview route stays available on web dev
The system SHALL provide an Entry Ritual state preview at `/dev/entry-ritual/:state` on web development builds. This route SHALL render production `ImprovementCollectionScreen` with a matching mock snapshot.

#### Scenario: Developer opens entry ritual preview
- **WHEN** the app runs in a web development build
- **AND** the developer opens `/dev/entry-ritual/focus`
- **THEN** the system opens the entry ritual preview
- **AND** renders production `ImprovementCollectionScreen` with mock data for `focus`

#### Scenario: EntryRitual preview supports all state segments
- **WHEN** the app runs in a web development build
- **AND** the developer opens `/dev/entry-ritual/:state` where state is `loading`, `error`, `locked`, `pre-reveal`, `focus`, `completion`, or `no-focus`
- **THEN** the system renders `ImprovementCollectionScreen` with mock data for that state

### Requirement: EntryRitual preview stays hidden from production navigation
The system SHALL NOT expose EntryRitual preview through product navigation, production builds, or native builds.

#### Scenario: User navigates product UI for entry ritual preview
- **WHEN** the user navigates top-level product screens
- **THEN** the system shows no nav item, menu action, or button for entry ritual preview

#### Scenario: App runs outside web dev mode for entry ritual preview
- **WHEN** the app runs in production or on native
- **THEN** `/dev/entry-ritual/:state` is unavailable

### Requirement: Preview routes distinguish experiments from production components
The system SHALL label or structure development-only preview routes so that experimental layout and motion variants are clearly separate from the production component vocabulary. Preview-only variants SHALL NOT be treated as supported production card or button variants.

#### Scenario: Developer opens a preview route
- **WHEN** a developer opens a web-only development preview route for layout or motion exploration
- **THEN** the preview indicates which pattern is the selected production pattern or otherwise labels variants as experiments
- **AND** the preview route does not imply that every visible variant is part of the production design system

### Requirement: Stale preview variants are removed or quarantined
The system SHALL remove stale preview variants that are no longer useful for implementation decisions or quarantine them behind an explicit experiment boundary. Production navigation and production components SHALL remain unaffected by preview cleanup.

#### Scenario: Implementation reviews review layout and motion previews
- **WHEN** stale review layout or motion variants are found
- **THEN** they are either removed or kept under an explicit experiment boundary
- **AND** production Review behavior remains the selected checklist accordion pattern unless a newer production decision is documented
