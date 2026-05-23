## MODIFIED Requirements

### Requirement: Onboarding copy follows active locale
The system SHALL render onboarding titles, body copy, controls, and accessibility labels in the active locale for supported languages `pt-BR` and `en`.

#### Scenario: First-time user with English locale
- **WHEN** the user opens onboarding with active locale `en`
- **THEN** onboarding instructional copy and control labels appear in English

#### Scenario: User changes language before returning to onboarding
- **WHEN** the user changes locale in app settings and re-enters onboarding
- **THEN** onboarding copy appears in the newly selected locale without requiring app restart
