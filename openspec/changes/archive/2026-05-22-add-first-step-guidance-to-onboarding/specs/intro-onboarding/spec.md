## ADDED Requirements

### Requirement: Onboarding shows first-step guidance
The system SHALL show the same first-step instruction copy used on the card screen within the onboarding flow before the user starts the diagnostic deck. The onboarding guidance SHALL communicate that the user can tap an answer to continue and drag or swipe the card as an alternative gesture.

#### Scenario: User views onboarding before starting the deck
- **WHEN** the user opens the onboarding flow
- **THEN** the onboarding screen shows the first-step guidance copy before the diagnostic deck begins

#### Scenario: User reads the gesture hint
- **WHEN** the user views the onboarding guidance
- **THEN** the copy explains that the user can tap a response to continue and drag or swipe the card as an alternative
