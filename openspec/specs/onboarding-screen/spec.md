# onboarding-screen Specification

## Purpose
Define the intro onboarding flow that prepares first-run and returning users to enter the diagnostic decks quickly without adding tutorial ceremony.
## Requirements
### Requirement: Onboarding screen omits decorative ghost number
The system SHALL render the onboarding screen without a large ghosted step number inside the onboarding card body. The onboarding screen SHALL continue to present the current step copy, swipe gestures, button actions, and completion behavior.

#### Scenario: First onboarding step renders cleanly
- **WHEN** the onboarding screen opens on the first step
- **THEN** the active card does not display a large ghosted step number inside the card body
- **AND** the step copy and navigation controls remain visible

#### Scenario: User advances through onboarding
- **WHEN** the user advances from one onboarding step to the next
- **THEN** the screen updates to the next step without introducing a ghosted number
- **AND** the existing swipe and button interactions continue to work

### Requirement: Onboarding focuses on activation, not product explanation
The system SHALL present a short two-step onboarding flow that frames the diagnostic value first and then explains how to answer a deck in concrete terms. The first step SHALL explain the purpose of the assessment, the expected 10 to 15 minute commitment, and that progress stays on-device. The second step SHALL explain that one response confirms the material is already convincing while the other response sends the item to the final review list.

#### Scenario: First-run user opens onboarding
- **WHEN** the user opens onboarding in first-run mode
- **THEN** the first step frames the diagnostic outcome and time commitment instead of teaching the product in abstract terms
- **AND** the second step explains how the response choices affect the final review

### Requirement: Onboarding remains skippable and mode-aware
The system SHALL show an enabled `Pular tutorial` secondary action on the first onboarding step. Activating that action SHALL preserve the current onboarding mode's exit behavior. The final primary action SHALL open the diagnostic during first-run onboarding and SHALL return to the previous screen during review-mode onboarding.

#### Scenario: First-run user skips onboarding
- **WHEN** the user taps `Pular tutorial` on the first onboarding step in first-run mode
- **THEN** the app marks onboarding as seen
- **AND** navigates to the first-run home entry state

#### Scenario: Review-mode user finishes onboarding
- **WHEN** the user reaches the last onboarding step in review mode and activates the primary action
- **THEN** the app returns to the previous screen instead of entering the first-run home state
