## ADDED Requirements

### Requirement: Review surfaces use imperative flagged-item titles
The system SHALL render flagged card titles in review-oriented surfaces using the card's localized imperative follow-up variant instead of the interrogative assessment variant. This requirement SHALL apply to the primary `ReviewScreen` row title and to any shared flagged-card review stack used to present the same work items.

#### Scenario: User opens review with flagged items
- **WHEN** the user navigates to `ReviewScreen` with one or more flagged cards
- **THEN** each flagged item title is shown in the localized imperative follow-up form
- **AND** the review surface does not show the interrogative assessment form for those item titles

#### Scenario: User expands a shared review stack item
- **WHEN** a shared flagged-card review stack renders a card title for a follow-up item
- **THEN** that title uses the same localized imperative follow-up form as `ReviewScreen`
- **AND** expansion, collapse, ordering, and guidance rendering behavior remain unchanged
