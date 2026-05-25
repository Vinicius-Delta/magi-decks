## ADDED Requirements

### Requirement: HomeScreen submenu exposes a web-only shortcut action
The system SHALL render an `Add shortcut` action inside the HomeScreen submenu only when running on web. The system SHALL NOT render this action on native iOS or Android platforms.

#### Scenario: HomeScreen submenu on web
- **WHEN** the app runs on web and the user opens the HomeScreen submenu
- **THEN** the submenu includes an `Add shortcut` action

#### Scenario: HomeScreen submenu on native
- **WHEN** the app runs on iOS or Android and the user opens the HomeScreen submenu
- **THEN** the submenu does not include an `Add shortcut` action

### Requirement: Web shortcut action provides prompt-first flow with fallback
When the user selects `Add shortcut` on web, the system SHALL first attempt a browser-native add/install prompt when available. If no prompt is available, the system SHALL provide manual instructions for adding the page to the home screen.

#### Scenario: Browser-native prompt is available
- **WHEN** the user taps `Add shortcut` on web in a browser session that exposes a supported add/install prompt
- **THEN** the system triggers that prompt flow

#### Scenario: Browser-native prompt is unavailable
- **WHEN** the user taps `Add shortcut` on web in a browser session without a supported add/install prompt
- **THEN** the system presents manual add-to-home-screen instructions
- **AND** the user is not left in a no-op state
