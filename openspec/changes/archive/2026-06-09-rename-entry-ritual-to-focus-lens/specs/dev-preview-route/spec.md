# Delta for dev-preview-route

## MODIFIED Requirements

### Requirement: Legacy Improve masonry preview stays available on web dev
The system SHALL keep the legacy Improve masonry implementation available on web development builds at `/dev/masonry-tile`. This preview is for comparison only and SHALL NOT replace production Deck Catalog or Focus Lens.

#### Scenario: Developer opens legacy masonry preview
- **WHEN** the app runs in a web development build
- **AND** the developer opens `/dev/masonry-tile`
- **THEN** the system opens the legacy Improve masonry preview
- **AND** it uses legacy masonry presentation, not production Focus Lens

### Requirement: Focus Lens state preview route stays available on web dev
The system SHALL provide a Focus Lens state preview at `/dev/focus-lens/:state` on web development builds. This route SHALL render production `ImprovementCollectionScreen` with a matching mock snapshot.

#### Scenario: Developer opens focus lens preview
- **WHEN** the app runs in a web development build
- **AND** the developer opens `/dev/focus-lens/focus`
- **THEN** the system opens the Focus Lens preview
- **AND** renders production `ImprovementCollectionScreen` with mock data for `focus`

#### Scenario: Focus Lens preview supports all state segments
- **WHEN** the app runs in a web development build
- **AND** the developer opens `/dev/focus-lens/:state` where state is `loading`, `error`, `locked`, `pre-reveal`, `focus`, `completion`, or `no-focus`
- **THEN** the system renders `ImprovementCollectionScreen` with mock data for that state

### Requirement: Focus Lens preview stays hidden from production navigation
The system SHALL NOT expose Focus Lens preview through product navigation, production builds, or native builds.

#### Scenario: User navigates product UI for focus lens preview
- **WHEN** the user navigates top-level product screens
- **THEN** the system shows no nav item, menu action, or button for Focus Lens preview

#### Scenario: App runs outside web dev mode for focus lens preview
- **WHEN** the app runs in production or on native
- **THEN** `/dev/focus-lens/:state` is unavailable
