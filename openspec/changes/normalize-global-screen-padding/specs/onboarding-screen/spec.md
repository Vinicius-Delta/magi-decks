## MODIFIED Requirements

### Requirement: Onboarding screen uses the shared frame contract
The system SHALL render `OnboardingScreen` using the shared screen frame contract used by the rest of the app surfaces. The contract SHALL use `SPACING.screen` for horizontal gutters and shared safe-area-aware vertical framing while preserving existing onboarding copy, step progression, swipe gestures, and completion behavior.

#### Scenario: First-run user opens onboarding
- **WHEN** onboarding opens in first-run mode
- **THEN** the screen uses the shared horizontal and vertical frame contract
- **AND** step content and controls continue to behave exactly as before

#### Scenario: Review-mode user revisits onboarding guidance
- **WHEN** onboarding opens in review mode
- **THEN** the screen uses the same shared frame contract
- **AND** the final action still returns to the previous screen in review mode
