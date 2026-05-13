# web-mobile-content-width Specification

## Purpose
TBD - created by archiving change web-mobile-content-width. Update Purpose after archive.
## Requirements
### Requirement: Web foreground content uses mobile-like width
The system SHALL center the web foreground app content and cap it at `480px` while allowing it to shrink to the available viewport width below `480px`. The system SHALL keep the ambient background full-screen behind the foreground content. Native iOS and Android layouts SHALL remain unconstrained by this web-only width rule.

#### Scenario: Desktop web viewport is wider than mobile content
- **WHEN** the app runs on web in a viewport wider than `480px`
- **THEN** the foreground app content is centered and no wider than `480px`
- **THEN** the ambient background still fills the browser viewport

#### Scenario: Web viewport is narrower than the cap
- **WHEN** the app runs on web in a viewport narrower than `480px`
- **THEN** the foreground app content uses the available viewport width without horizontal overflow caused by the width cap

#### Scenario: Native platforms render normally
- **WHEN** the app runs on iOS or Android
- **THEN** the foreground app content is not constrained by the web max-width frame

