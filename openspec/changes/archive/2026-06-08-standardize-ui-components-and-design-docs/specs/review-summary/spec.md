## ADDED Requirements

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
