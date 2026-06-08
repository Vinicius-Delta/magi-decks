## Purpose

Define the shared production UI component vocabulary, centralized deck themes, and design-document sync rules for Gap Assessment.

## Requirements

### Requirement: Shared button components define the production action vocabulary
The system SHALL provide shared button components for production screens. The shared button vocabulary SHALL include only named product-role variants for primary, secondary, warning, decision-yes, decision-no, and icon actions. Production screens SHALL use these shared components for app buttons and navigation icon buttons instead of defining new local button skins.

#### Scenario: Production screen renders an app action
- **WHEN** a production screen renders a primary, secondary, warning, decision-yes, decision-no, or icon action
- **THEN** the action is rendered through the shared button component vocabulary
- **AND** the screen does not define a visually independent local button skin for that action

#### Scenario: Button variant contract is verified
- **WHEN** a shared button variant is rendered
- **THEN** it exposes the expected accessibility role, disabled state, pressed state, minimum touch target, radius, border, fill, and text treatment for its named product role

### Requirement: Shared card components define the production surface vocabulary
The system SHALL provide shared card components for production screens. The shared card vocabulary SHALL include card roles for neutral surface cards, stacked paper cards, state cards, diagnostic prompt cards, deck summary cards, and review action cards. Production screens SHALL compose these shared cards instead of recreating equivalent local card shells.

#### Scenario: Production screen renders a repeated card pattern
- **WHEN** a production screen renders a card pattern that matches a shared card role
- **THEN** the card is composed from the shared card component for that role
- **AND** the screen only supplies content, behavior handlers, animation styles, or layout placement that are specific to that screen

#### Scenario: New card role is needed
- **WHEN** implementation requires a card treatment that does not fit an existing shared card role
- **THEN** the new role is named in the design system before it is used in production
- **AND** the role defines where it may be used

### Requirement: Stacked paper cards use one shared layer contract
The system SHALL provide a shared stacked paper card component that renders the decorative back layers and foreground surface used by diagnostic card flows. The shared component SHALL keep decorative layers non-interactive and SHALL allow screens to supply animation and gesture behavior to the foreground surface.

#### Scenario: Diagnostic flow renders stacked card depth
- **WHEN** Card, Onboarding, or Entry Ritual renders a stacked diagnostic surface
- **THEN** the decorative paper layers come from the shared stacked paper card contract
- **AND** pointer or gesture handling remains attached only to the intended interactive foreground surface

### Requirement: Deck identity themes are centralized
The system SHALL expose deck identity themes from one shared production module. Production screens and components SHALL use the shared deck theme module for `curriculo`, `portfolio`, and `linkedin` colors instead of defining local deck theme maps.

#### Scenario: Screen needs deck-specific tinting
- **WHEN** a production screen or component needs a deck-specific surface, muted surface, border, or accent value
- **THEN** it obtains that value from the shared deck theme module
- **AND** no duplicate production deck theme map is defined in that screen or component

### Requirement: Design-system documents match production tokens and components
The system SHALL keep `DESIGN.md`, `DESIGN.json`, and `docs/design-system.html` aligned with the production token values in `tokens.ts` and with the shared button and card component vocabulary. The docs SHALL distinguish production components from preview-only experiments.

#### Scenario: Design docs list production tokens
- **WHEN** the design-system documents list color, spacing, radius, typography, or component tokens
- **THEN** the listed values match the production token source
- **AND** the docs do not include undefined tokens

#### Scenario: Design docs describe production components
- **WHEN** the design-system documents describe card and button variants
- **THEN** the descriptions match the shared production component vocabulary
- **AND** preview-only variants are either absent or explicitly labeled as experiments

### Requirement: Production variants require named product roles
The system SHALL prevent production screens from adding visually distinct card or button variants unless the variant has a named product role in the shared component system. Visual preference alone SHALL NOT be sufficient reason to add a production card or button variant.

#### Scenario: Developer adds a new production button or card variant
- **WHEN** a new production card or button variant is introduced
- **THEN** the variant has a named product role and design-system documentation
- **AND** its use case cannot be represented by an existing shared variant
