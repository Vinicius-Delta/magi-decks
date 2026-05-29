## MODIFIED Requirements

### Requirement: Legacy Improve masonry screen remains available on a web-only dev preview route
The system SHALL keep the legacy Improve masonry implementation available on web development builds at the URL suffix `/dev/masonry-tile`. This preview route SHALL be for development comparison only and SHALL NOT replace the production Deck Catalog or Entry Ritual destinations.

#### Scenario: Developer opens the legacy masonry preview on web dev
- **WHEN** the app is running in a web development build
- **AND** the developer opens the `/dev/masonry-tile` URL suffix
- **THEN** the system opens the legacy Improve masonry preview
- **AND** the preview uses the legacy masonry presentation rather than the production Entry Ritual flow
