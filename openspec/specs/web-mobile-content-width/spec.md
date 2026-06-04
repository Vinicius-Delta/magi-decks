## Purpose

Define one shared web foreground width contract for major app surfaces, while leaving native framing unchanged.

## Requirements

### Requirement: Web foreground content width is unified
The system SHALL center and constrain foreground app content on web with one shared max-width contract across `OnboardingScreen`, `HomeScreen`, `CardScreen`, and `ReviewScreen`. The contract SHALL preserve mobile-like readability and spacing while letting narrow viewports shrink without horizontal overflow. Native iOS and Android layouts SHALL remain unaffected. On `HomeScreen`, nested overlays such as submenu panels SHALL stay inside the same web foreground width boundary.

#### Scenario: Desktop viewport is wider than app frame
- **WHEN** the app runs on web in a wide viewport and the user navigates across Onboarding, Home, Card, and Review
- **THEN** all four screens use the same centered foreground max-width behavior
- **AND** no screen uses a conflicting web width rule

#### Scenario: Web viewport is narrower than max-width cap
- **WHEN** the app runs on web in a narrow viewport
- **THEN** each screen shrinks to available width without horizontal overflow caused by the cap

#### Scenario: Native platforms render normally
- **WHEN** the app runs on iOS or Android
- **THEN** web max-width constraints are not applied

#### Scenario: Home submenu opens near edge on web
- **WHEN** a Home submenu opens and default position would overflow the constrained web frame
- **THEN** the submenu is repositioned or resized to stay fully visible inside that frame
- **AND** submenu content remains readable without clipping outside the frame
