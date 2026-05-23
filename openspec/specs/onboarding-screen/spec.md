## Purpose

Document the shared layout and prompt title role contract for the onboarding screen.
## Requirements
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

### Requirement: Onboarding uses the shared prompt title role
The system SHALL render onboarding step titles using the shared prompt-title role defined by the app typography system so the onboarding surface aligns with the rest of the diagnostic flow.

#### Scenario: First-run user opens onboarding
- **WHEN** onboarding opens in first-run mode
- **THEN** the current onboarding step title uses the shared prompt-title role
- **AND** the existing step body, controls, and progression behavior remain unchanged

### Requirement: Onboarding titles keep compact fallback behavior
The system SHALL preserve compact fallback behavior for onboarding step titles when the shared prompt-title role would otherwise exceed the intended line fit for the onboarding card layout.

#### Scenario: Review-mode user opens a long onboarding step title
- **WHEN** an onboarding step title would exceed the intended line fit at the default prompt-title treatment
- **THEN** the onboarding screen uses the compact prompt-title fallback
- **AND** the existing swipe and button interactions remain unchanged

### Requirement: Onboarding copy follows active locale
The system SHALL render onboarding titles, body copy, controls, and accessibility labels in the active locale for supported languages `pt-BR` and `en`.

#### Scenario: First-time user with English locale
- **WHEN** the user opens onboarding with active locale `en`
- **THEN** onboarding instructional copy and control labels appear in English

#### Scenario: User changes language before returning to onboarding
- **WHEN** the user changes locale in app settings and re-enters onboarding
- **THEN** onboarding copy appears in the newly selected locale without requiring app restart

