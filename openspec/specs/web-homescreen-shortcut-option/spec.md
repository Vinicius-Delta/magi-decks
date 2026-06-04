## ADDED Requirements

### Requirement: HomeScreen submenu exposes a web-only shortcut action
The system SHALL render an `Add shortcut` action in the HomeScreen submenu only on web. The system SHALL NOT render it on iOS or Android.

#### Scenario: HomeScreen submenu on web
- **WHEN** the app runs on web and the user opens the HomeScreen submenu
- **THEN** the submenu includes `Add shortcut`

#### Scenario: HomeScreen submenu on native
- **WHEN** the app runs on iOS or Android and the user opens the HomeScreen submenu
- **THEN** the submenu does not include `Add shortcut`

### Requirement: Web shortcut action uses prompt-first flow with fallback
When the user selects `Add shortcut` on web, the system SHALL first try a browser-native add/install prompt when available. If no prompt is available, the system SHALL show manual add-to-home-screen instructions.

#### Scenario: Browser-native prompt is available
- **WHEN** the user taps `Add shortcut` on web in a browser session with a supported add/install prompt
- **THEN** the system triggers that prompt flow

#### Scenario: Browser-native prompt is unavailable
- **WHEN** the user taps `Add shortcut` on web in a browser session without a supported add/install prompt
- **THEN** the system shows manual add-to-home-screen instructions
- **AND** the user is not left in a no-op state
