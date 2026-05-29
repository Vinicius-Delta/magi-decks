## ADDED Requirements

### Requirement: Entry Ritual focus surfaces use imperative titles
The system SHALL render the recommended focus card and the resumed same-day focus card using the card's localized imperative follow-up variant instead of the interrogative assessment variant. This requirement SHALL apply both before the user starts work immediately and when the same locked focus is resumed later that day.

#### Scenario: User reveals a next focus
- **WHEN** the user reveals a Next Focus in Entry Ritual
- **THEN** the revealed card title is shown in the localized imperative follow-up form
- **AND** the source deck, tip, steps, and action choices remain unchanged

#### Scenario: User resumes a locked focus later the same day
- **WHEN** a Daily Focus Lock is active and the user reopens Entry Ritual
- **THEN** the resumed focus card title is shown in the same localized imperative follow-up form
- **AND** the ritual does not fall back to the interrogative assessment title on the resumed focus surface
