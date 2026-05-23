## MODIFIED Requirements

### Requirement: Review heading uses the shared screen header title role
The system SHALL render the `ReviewScreen` heading using the shared screen-header title role defined by the app typography system so the review surface aligns with the screen-level title treatment used elsewhere in the assessment flow.

#### Scenario: User completes a deck and opens review
- **WHEN** the user navigates from `CardScreen` to `ReviewScreen`
- **THEN** the review heading uses the shared screen-header title role
- **AND** the existing review expansion, retake, and navigation behavior remain unchanged