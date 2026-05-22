## MODIFIED Requirements

### Requirement: Web foreground content width is unified across app surfaces
The system SHALL center and constrain foreground app content on web using one shared max-width contract across `OnboardingScreen`, `HomeScreen`, `CardScreen`, and `ReviewScreen`. The web contract SHALL preserve mobile-like readability and spacing rhythm while allowing narrow viewports to shrink without horizontal overflow. Native iOS and Android layouts SHALL remain unconstrained by this web-only width rule.

#### Scenario: Desktop web viewport is wider than the app frame
- **WHEN** the app runs on web in a wide viewport and the user navigates across Onboarding, Home, Card, and Review
- **THEN** all four screens use the same centered foreground max-width behavior
- **AND** no screen uses a conflicting or screen-specific web width rule

#### Scenario: Web viewport is narrower than the max-width cap
- **WHEN** the app runs on web in a narrow viewport
- **THEN** each screen shrinks to available width without horizontal overflow caused by the cap

#### Scenario: Native platforms render with native framing rules
- **WHEN** the app runs on iOS or Android
- **THEN** web max-width constraints are not applied
