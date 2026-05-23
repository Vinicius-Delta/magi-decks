## MODIFIED Requirements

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