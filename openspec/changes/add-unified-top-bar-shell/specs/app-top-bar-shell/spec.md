## ADDED Requirements

### Requirement: Unified top-bar shell is available for app surfaces
The system SHALL provide a reusable top-bar shell with exactly three aligned zones: a left circular slot, a centered title slot, and a right circular slot. The shell SHALL support contextual actions and explicit placeholder mode per side so screens can preserve a consistent visual frame without inventing new behavior.

#### Scenario: Home uses a left placeholder and utility menu on the right
- **WHEN** the user opens `HomeScreen`
- **THEN** the top bar shows a non-interactive left placeholder circle
- **AND** the center shows the localized Home title
- **AND** the right circle opens the existing utility menu actions

#### Scenario: Card uses contextual left action and utility menu on the right
- **WHEN** the user opens `CardScreen`
- **THEN** the top bar left circle performs the existing back navigation action
- **AND** the center shows the localized deck title context
- **AND** the right circle opens the existing utility menu actions

### Requirement: Top-bar slots preserve accessibility semantics
The system SHALL expose accessibility labels and states for interactive slot actions and SHALL expose placeholder slots as non-interactive. The centered title SHALL remain localizable and readable under existing shared frame constraints on web and native.

#### Scenario: Screen reader focuses slot actions
- **WHEN** a slot action is interactive
- **THEN** the slot has an actionable accessibility role and localized label
- **AND** activating the slot triggers the same outcome as the prior screen-specific control

#### Scenario: Screen reader focuses placeholder slot
- **WHEN** a slot is configured as placeholder
- **THEN** the slot is not announced as actionable
- **AND** the title remains centered and accessible
