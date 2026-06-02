## ADDED Requirements

### Requirement: Onboarding uses shared diagnostic card and button primitives
The system SHALL render Onboarding using the shared stacked paper card, diagnostic prompt card, segmented progress, and app button components while preserving existing first-run and review-mode behavior.

#### Scenario: First-run user opens onboarding
- **WHEN** onboarding opens in first-run mode
- **THEN** the onboarding card stack and prompt content use the shared diagnostic card primitives
- **AND** the onboarding actions use shared button variants
- **AND** step progression, swipe behavior, completion, and localization remain unchanged

#### Scenario: Review-mode user opens onboarding
- **WHEN** onboarding opens in review mode
- **THEN** the same shared card, progress, and button primitives are used
- **AND** the final action still returns to the previous review context

### Requirement: Onboarding local styles are limited to step-specific composition
The system SHALL keep Onboarding screen-local styles limited to step-specific content layout, animation orchestration, and any layout placement that cannot be represented by shared UI components.

#### Scenario: Implementation reviews Onboarding styles
- **WHEN** Onboarding styles are inspected after migration
- **THEN** repeated stacked-card layer styles, progress segment styles, and button skins are not defined locally
- **AND** step-specific pair cards, swipe animation, and content layout may remain local where they are unique to onboarding
