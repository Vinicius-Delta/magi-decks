## Purpose

Define shared layout, prompt-title role, and localization for Onboarding.

## Requirements

### Requirement: Onboarding uses the shared frame contract
The system SHALL render `OnboardingScreen` with the shared screen frame contract used by other app surfaces, including `SPACING.screen` horizontal gutters and safe-area-aware vertical framing, while preserving onboarding copy, step progression, swipe gestures, and completion behavior.

#### Scenario: First-run user opens onboarding
- **WHEN** onboarding opens in first-run mode
- **THEN** the screen uses the shared horizontal and vertical frame contract
- **AND** step content and controls behave as before

#### Scenario: Review-mode user revisits onboarding
- **WHEN** onboarding opens in review mode
- **THEN** the screen uses the same shared frame contract
- **AND** the final action still returns to the previous screen

### Requirement: Onboarding uses the shared prompt title role
The system SHALL render onboarding step titles with the shared prompt-title role.

#### Scenario: First-run user opens onboarding
- **WHEN** onboarding opens in first-run mode
- **THEN** the current step title uses the shared prompt-title role
- **AND** step body, controls, and progression remain unchanged

### Requirement: Onboarding titles keep compact fallback
The system SHALL preserve compact fallback behavior when a normal prompt-title treatment would exceed intended line fit for the onboarding card layout.

#### Scenario: Long onboarding step title
- **WHEN** an onboarding step title would exceed intended line fit at default prompt-title
- **THEN** onboarding uses compact prompt-title fallback
- **AND** existing swipe and button interactions remain unchanged

### Requirement: Onboarding copy follows active locale
The system SHALL render onboarding titles, body copy, controls, and accessibility labels in active locale for `pt-BR` and `en`.

#### Scenario: First-time user with English locale
- **WHEN** the user opens onboarding with active locale `en`
- **THEN** onboarding copy and control labels appear in English

#### Scenario: User changes language before returning
- **WHEN** the user changes locale in app settings and re-enters onboarding
- **THEN** onboarding copy appears in the new locale without app restart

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
