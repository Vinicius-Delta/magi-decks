## ADDED Requirements

### Requirement: Preview routes distinguish experiments from production components
The system SHALL label or structure development-only preview routes so that experimental layout and motion variants are clearly separate from the production component vocabulary. Preview-only variants SHALL NOT be treated as supported production card or button variants.

#### Scenario: Developer opens a preview route
- **WHEN** a developer opens a web-only development preview route for layout or motion exploration
- **THEN** the preview indicates which pattern is the selected production pattern or otherwise labels variants as experiments
- **AND** the preview route does not imply that every visible variant is part of the production design system

### Requirement: Stale preview variants are removed or quarantined
The system SHALL remove stale preview variants that are no longer useful for implementation decisions or quarantine them behind an explicit experiment boundary. Production navigation and production components SHALL remain unaffected by preview cleanup.

#### Scenario: Implementation reviews review layout and motion previews
- **WHEN** stale review layout or motion variants are found
- **THEN** they are either removed or kept under an explicit experiment boundary
- **AND** production Review behavior remains the selected checklist accordion pattern unless a newer production decision is documented
