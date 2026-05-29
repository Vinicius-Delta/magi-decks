## Purpose

Document the shared layout and title role contract for the review screen.
## Requirements
### Requirement: Review screen uses the shared frame contract
The system SHALL render `ReviewScreen` using the same shared screen frame contract applied across app surfaces. The contract SHALL use `SPACING.screen` horizontal gutters and shared safe-area-aware vertical framing while preserving existing review expansion, retake confirmation, and navigation actions.

#### Scenario: User opens review after answering a deck
- **WHEN** the user navigates from Card to Review
- **THEN** Review uses the shared horizontal and vertical frame contract
- **AND** review card expansion/collapse and retake actions behave as before

#### Scenario: User returns from review to home
- **WHEN** the user leaves Review for Home
- **THEN** no change is introduced to navigation outcomes by the frame normalization

### Requirement: Review heading uses the shared screen header title role
The system SHALL render the `ReviewScreen` heading using the shared screen-header title role defined by the app typography system so the review surface aligns with the screen-level title treatment used elsewhere in the assessment flow.

#### Scenario: User completes a deck and opens review
- **WHEN** the user navigates from `CardScreen` to `ReviewScreen`
- **THEN** the review heading uses the shared screen-header title role
- **AND** the existing review expansion, retake, and navigation behavior remain unchanged

### Requirement: Review summary copy follows active locale
The system SHALL render review summary headings, status messages, action labels, confirmation copy, error copy, and accessibility labels in the active locale for supported languages `pt-BR` and `en`.

#### Scenario: User completes deck in Portuguese and reviews in English
- **WHEN** the user completes a deck, switches locale to `en`, and opens review
- **THEN** review summary copy is shown in English
- **AND** flagged-item detection and ordering remain unchanged

#### Scenario: Review error state in selected locale
- **WHEN** review data fails to load
- **THEN** the error title, body text, and retry action are shown in the active locale

### Requirement: Expanded flagged card guidance is concise and non-duplicated
The system SHALL render each expanded flagged review card with a single `dica` paragraph and a single `Como fazer` section. The `dica` paragraph SHALL appear without a dedicated "Why this matters" subtitle and without a separator line directly between the card title area and the `dica` paragraph.

#### Scenario: User expands a flagged review card
- **WHEN** the user expands a flagged item on `ReviewScreen`
- **THEN** the card shows one `dica` paragraph (no duplicated intro block)
- **AND** the card does not show the "Why this matters" subtitle above `dica`
- **AND** the card does not show a divider line directly below the card title before `dica`

#### Scenario: User reads action steps after the guidance paragraph
- **WHEN** the expanded flagged card renders the action steps
- **THEN** the `Como fazer` section remains visible with its ordered steps
- **AND** existing flagged-item ordering and expansion behavior remain unchanged

### Requirement: Flagged review items use a flat checklist accordion
The system SHALL render flagged review items as a flat checklist where each row collapses to a compact index and title summary. The system SHALL expand at most one flagged item at a time inline within the same row container. Tapping the active row SHALL collapse it. Tapping another row SHALL collapse the previous row and expand the selected row.

#### Scenario: User scans flagged items on review
- **WHEN** the user opens `ReviewScreen` with one or more flagged items
- **THEN** flagged items render as a flat vertical checklist without paper-stack depth
- **AND** collapsed rows show a compact index and title preview

#### Scenario: User expands a different flagged item
- **WHEN** the user expands one flagged item and then taps another flagged item
- **THEN** only the newly selected item remains expanded
- **AND** the previously expanded item returns to its collapsed checklist row

#### Scenario: User collapses the active flagged item
- **WHEN** the user taps the currently expanded flagged item
- **THEN** the item collapses back to its compact checklist row
- **AND** no other flagged item expands automatically

### Requirement: All-approved review state uses a completed deck visual
The system SHALL render a visually distinct all-approved state when a completed deck has zero flagged review items. The state SHALL use a closed completed-deck visual metaphor that communicates the diagnostic round is finished while preserving the review screen frame, navigation, retake behavior, locale support, and reduced-motion behavior.

#### Scenario: User completes a deck with all items approved
- **WHEN** the user reaches `ReviewScreen` after approving every deck item
- **THEN** the screen shows a dedicated all-approved success panel
- **AND** the panel uses a closed completed-deck visual metaphor
- **AND** the panel includes the checked item count and localized supporting copy
- **AND** the retake action remains available below the success state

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
