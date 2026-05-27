## ADDED Requirements

### Requirement: Legacy Improve carousel remains available on a web-only dev preview route
The system SHALL keep the legacy Improve carousel implementation available on web development builds at the URL suffix `/dev/improve-carousel`. This preview route SHALL be for development comparison only and SHALL NOT replace the production Improve destination.

#### Scenario: Developer opens the legacy carousel preview on web dev
- **WHEN** the app is running in a web development build
- **AND** the developer opens the `/dev/improve-carousel` URL suffix
- **THEN** the system opens the legacy Improve carousel preview
- **AND** the preview uses the legacy carousel presentation rather than the production masonry overview

### Requirement: Legacy Improve carousel preview stays hidden from production navigation
The system SHALL NOT expose the legacy Improve carousel preview through product navigation. The system SHALL NOT make the preview route available in production builds or native builds.

#### Scenario: User navigates through the product UI
- **WHEN** the user navigates through top-level product screens
- **THEN** the system does not show a navigation item, menu action, or button for the legacy carousel preview

#### Scenario: App runs outside web development mode
- **WHEN** the app is running in a production build or on a native platform
- **THEN** the `/dev/improve-carousel` preview route is not available
