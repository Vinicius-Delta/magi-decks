## ADDED Requirements

### Requirement: All-approved review state uses a completed deck visual
The system SHALL render a visually distinct all-approved state when a completed deck has zero flagged review items. The state SHALL use a closed completed-deck visual metaphor that communicates the diagnostic round is finished while preserving the review screen frame, navigation, retake behavior, locale support, and reduced-motion behavior.

#### Scenario: User completes a deck with all items approved
- **WHEN** the user reaches `ReviewScreen` after approving every deck item
- **THEN** the screen shows a dedicated all-approved success panel
- **AND** the panel uses a closed completed-deck visual metaphor
- **AND** the panel includes the checked item count and localized supporting copy
- **AND** the retake action remains available below the success state
