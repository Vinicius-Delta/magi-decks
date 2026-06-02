## Purpose

Development-only access to legacy UI implementations through web-only URL suffixes, hidden from production navigation.
## Requirements
### Requirement: Legacy Improve masonry screen remains available on a web-only dev preview route
The system SHALL keep the legacy Improve masonry implementation available on web development builds at the URL suffix `/dev/masonry-tile`. This preview route SHALL be for development comparison only and SHALL NOT replace the production Deck Catalog or Entry Ritual destinations.

#### Scenario: Developer opens the legacy masonry preview on web dev
- **WHEN** the app is running in a web development build
- **AND** the developer opens the `/dev/masonry-tile` URL suffix
- **THEN** the system opens the legacy Improve masonry preview
- **AND** the preview uses the legacy masonry presentation rather than the production Entry Ritual flow

### Requirement: Legacy Improve masonry preview stays hidden from production navigation
The system SHALL NOT expose the legacy Improve masonry preview through product navigation. The system SHALL NOT make the preview route available in production builds or native builds.

#### Scenario: User navigates through the product UI
- **WHEN** the user navigates through top-level product screens
- **THEN** the system does not show a navigation item, menu action, or button for the legacy masonry preview

#### Scenario: App runs outside web development mode
- **WHEN** the app is running in a production build or on a native platform
- **THEN** the `/dev/masonry-tile` preview route is not available

### Requirement: Review layout exploration preview remains available on a web-only dev route
The system SHALL keep the Review layout exploration hub available on web development builds at the URL suffix `/dev/review-layouts`. This preview route SHALL be for development comparison only and SHALL NOT replace the production `ReviewScreen` or expose layout variants through product navigation.

#### Scenario: Developer opens the review layout preview on web dev
- **WHEN** the app is running in a web development build
- **AND** the developer opens the `/dev/review-layouts` URL suffix
- **THEN** the system opens the review layout preview hub
- **AND** the hub allows switching between the five review layout prototypes without changing the URL

### Requirement: Review layout preview stays hidden from production navigation
The system SHALL NOT expose the review layout preview through product navigation. The system SHALL NOT make the preview route available in production builds or native builds.

#### Scenario: User navigates through the product UI
- **WHEN** the user navigates through top-level product screens
- **THEN** the system does not show a navigation item, menu action, or button for the review layout preview

#### Scenario: App runs outside web development mode for review layouts
- **WHEN** the app is running in a production build or on a native platform
- **THEN** the `/dev/review-layouts` preview route is not available

### Requirement: EntryRitual state preview route available on web dev builds
The system SHALL provide an entry ritual state preview route at the URL pattern `/dev/entry-ritual/:state` on web development builds. This route SHALL render the production `ImprovementCollectionScreen` component with a mock snapshot corresponding to the requested state.

#### Scenario: Developer opens the entry ritual preview on web dev
- **WHEN** the app is running in a web development build
- **AND** the developer opens the `/dev/entry-ritual/focus` URL
- **THEN** the system opens the entry ritual state preview
- **AND** the preview renders the production `ImprovementCollectionScreen` component with mock data for the `focus` state

#### Scenario: EntryRitual preview shows all available state segments
- **WHEN** the app is running in a web development build
- **AND** the developer opens `/dev/entry-ritual/:state` where `:state` is one of `loading`, `error`, `locked`, `pre-reveal`, `focus`, `completion`, or `no-focus`
- **THEN** the system renders the `ImprovementCollectionScreen` component with mock data for the requested state

### Requirement: EntryRitual state preview stays hidden from production navigation
The system SHALL NOT expose the entry ritual state preview through product navigation. The system SHALL NOT make the preview route available in production builds or native builds.

#### Scenario: User navigates through the product UI
- **WHEN** the user navigates through top-level product screens
- **THEN** the system does not show a navigation item, menu action, or button for the entry ritual state preview

#### Scenario: App runs outside web development mode for entry ritual preview
- **WHEN** the app is running in a production build or on a native platform
- **THEN** the `/dev/entry-ritual/:state` preview route is not available

