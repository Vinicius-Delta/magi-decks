## ADDED Requirements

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