## Purpose

Define shared layout, titles, content, and behavior for Review.

## Requirements

### Requirement: Review uses shared frame contract
The system SHALL render `ReviewScreen` with the same shared screen frame contract used across app surfaces, including `SPACING.screen` horizontal gutters and safe-area-aware vertical framing, while preserving expansion, retake confirmation, and navigation behavior.

#### Scenario: User opens review after a deck
- **WHEN** the user goes from Card to Review
- **THEN** Review uses shared horizontal and vertical framing
- **AND** expansion, collapse, and retake still behave as before

#### Scenario: User returns home
- **WHEN** the user leaves Review for Home
- **THEN** frame normalization does not change navigation outcomes

### Requirement: Review heading uses shared title role
The system SHALL render the `ReviewScreen` heading with the shared screen-header title role.

#### Scenario: User opens review
- **WHEN** the user navigates from `CardScreen` to `ReviewScreen`
- **THEN** the review heading uses the shared screen-header title role
- **AND** other review behavior stays unchanged

### Requirement: Review copy follows active locale
The system SHALL render headings, status copy, actions, confirmations, errors, and accessibility labels in active locale for `pt-BR` and `en`.

#### Scenario: User reviews in English
- **WHEN** the user completes a deck, switches locale to `en`, and opens Review
- **THEN** review copy appears in English
- **AND** flagged-item detection and ordering stay unchanged

#### Scenario: Review error in active locale
- **WHEN** review data fails to load
- **THEN** error title, body, and retry action use the active locale

### Requirement: Expanded flagged guidance is concise and non-duplicated
The system SHALL render each expanded flagged card with one `dica` paragraph and one `Como fazer` section. The `dica` paragraph SHALL have no `Why this matters` subtitle and no divider directly below the title.

#### Scenario: User expands a flagged card
- **WHEN** the user expands a flagged item on `ReviewScreen`
- **THEN** the card shows one `dica` paragraph
- **AND** it shows no `Why this matters` subtitle
- **AND** it shows no divider directly between title and `dica`

#### Scenario: User reads action steps
- **WHEN** the expanded card renders action steps
- **THEN** the `Como fazer` section remains visible
- **AND** ordering and expansion behavior stay unchanged

### Requirement: Flagged items use a flat checklist accordion
The system SHALL render flagged items as a flat checklist. Each row collapses to compact index and title summary. At most one item SHALL be expanded at a time inline in the same row container. Tapping the active row SHALL collapse it. Tapping another row SHALL collapse the old row and expand the new one.

#### Scenario: User scans flagged items
- **WHEN** `ReviewScreen` has one or more flagged items
- **THEN** items render as a flat vertical checklist without paper-stack depth
- **AND** collapsed rows show compact index and title preview

#### Scenario: User expands a different item
- **WHEN** one flagged item is expanded and the user taps another
- **THEN** only the new item remains expanded
- **AND** the previous item collapses

#### Scenario: User collapses active item
- **WHEN** the user taps the currently expanded item
- **THEN** it collapses
- **AND** no other item expands automatically

### Requirement: All-approved review state uses completed deck visual
The system SHALL render a distinct success state when a completed deck has zero flagged items. The state SHALL use a closed completed-deck visual while preserving frame, navigation, retake behavior, locale support, and reduced-motion behavior.

#### Scenario: User approves every item
- **WHEN** the user reaches `ReviewScreen` after approving every deck item
- **THEN** the screen shows a dedicated all-approved panel
- **AND** it uses a closed completed-deck visual
- **AND** it includes checked item count and localized copy
- **AND** retake remains available below it

### Requirement: Review titles use imperative follow-up variants
The system SHALL render flagged card titles on review surfaces with the localized imperative follow-up variant, not the interrogative assessment variant. This applies to `ReviewScreen` rows and any shared flagged-card review stack.

#### Scenario: User opens review with flagged items
- **WHEN** the user opens `ReviewScreen` with flagged cards
- **THEN** each flagged title uses the localized imperative follow-up form
- **AND** the interrogative assessment form is not shown there

#### Scenario: Shared review stack expands an item
- **WHEN** a shared flagged-card review stack renders a follow-up title
- **THEN** it uses the same localized imperative follow-up form as `ReviewScreen`
- **AND** expansion, collapse, ordering, and guidance stay unchanged

### Requirement: Review uses shared header, action, state, and review-card primitives
The system SHALL render Review using shared production primitives for the screen header, icon back action, app actions, empty/error/completion states, and review action cards while preserving the existing checklist accordion behavior.

#### Scenario: User opens review with flagged items
- **WHEN** Review opens with one or more flagged items
- **THEN** the screen header and back action use shared production primitives
- **AND** the flagged rows use the shared review action card role or a component that conforms to that role
- **AND** existing expansion, collapse, ordering, and imperative title behavior remains unchanged

#### Scenario: User opens review with zero flagged items
- **WHEN** Review opens with no flagged items
- **THEN** the all-approved state uses the shared state-card vocabulary where applicable
- **AND** the completed deck visual and retake behavior remain unchanged

### Requirement: Review actions use shared button variants
The system SHALL render Review retry, back, retake, cancel, confirm, and return actions through the shared button component vocabulary.

#### Scenario: User interacts with review footer actions
- **WHEN** the user uses retake, cancel, confirm, or return actions on Review
- **THEN** each action uses the shared button variant matching its product role
- **AND** retake confirmation and navigation outcomes remain unchanged

### Requirement: Review local styles are limited to list behavior and composition
The system SHALL keep Review screen-local styles limited to list layout, accordion animation orchestration, footer placement, and review-specific composition that cannot be represented by shared UI components.

#### Scenario: Implementation reviews Review styles
- **WHEN** Review styles are inspected after migration
- **THEN** repeated button skins, state action styles, header icon button styles, and deck theme maps are not defined locally
- **AND** review-specific animation and list placement styles may remain local
