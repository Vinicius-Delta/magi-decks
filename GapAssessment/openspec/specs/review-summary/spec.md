# review-summary Specification

## Purpose
TBD - created by archiving change review-all-tips-toggle. Update Purpose after archive.
## Requirements
### Requirement: Review Summary defaults to flagged-only view

The Review Summary SHALL open in flagged-only view showing only Cards answered `preciso-melhorar`, ordered by deck catalog position. When no Cards are flagged, the Review Summary SHALL show the existing clear-state completion panel instead of a Card list.

#### Scenario: Deck with flagged Cards opens flagged list

- **WHEN** the user completes an Assessment Deck with at least one Card answered `preciso-melhorar`
- **THEN** the Review Summary lists only those flagged Cards
- **AND** the footer secondary action reads **Ver todas as dicas** (pt-BR) or **See all tips** (en)

#### Scenario: Deck with no flagged Cards opens clear state

- **WHEN** the user completes an Assessment Deck where every Card is answered `ja-fiz`
- **THEN** the Review Summary shows the clear-state completion panel
- **AND** no flagged Card list is shown
- **AND** the footer secondary action reads **Ver todas as dicas** (pt-BR) or **See all tips** (en)

### Requirement: User can toggle to all-tips view

The Review Summary SHALL provide a footer toggle that switches between flagged-only view and all-tips view on the same screen without navigation.

#### Scenario: Toggle from flagged-only to all tips

- **WHEN** the user is in flagged-only view and activates **Ver todas as dicas**
- **THEN** the Review Summary shows every Card in the deck in catalog order
- **AND** each Card shows its `dica` and `passos` when expanded
- **AND** the footer secondary action reads **Ver só sinalizados** (pt-BR) or **See flagged only** (en)
- **AND** the clear-state completion panel is hidden if it was visible

#### Scenario: Toggle back from all tips to flagged-only

- **WHEN** the user is in all-tips view and activates **Ver só sinalizados**
- **THEN** the Review Summary returns to flagged-only view
- **AND** only `preciso-melhorar` Cards are listed
- **AND** the clear-state completion panel is shown again when no Cards are flagged

### Requirement: Approved Cards appear visually secondary in all-tips view

In all-tips view, Cards answered `ja-fiz` SHALL use visually secondary styling relative to Cards answered `preciso-melhorar`. Approved Cards SHALL remain expandable with full `dica` and `passos` content.

#### Scenario: Mixed deck in all-tips view

- **WHEN** the user opens all-tips view for a deck with both `ja-fiz` and `preciso-melhorar` Cards
- **THEN** `ja-fiz` Cards appear visually secondary to `preciso-melhorar` Cards
- **AND** `ja-fiz` Cards MAY show a **Já fiz** / **Already done** badge in collapsed state
- **AND** expanding a `ja-fiz` Card reveals its full tip content

#### Scenario: All-approved deck in all-tips view

- **WHEN** the user opens all-tips view for a deck where every Card is `ja-fiz`
- **THEN** all Cards appear in deck order with visually secondary styling
- **AND** the Review Summary header uses the all-tips title copy for the deck surface

### Requirement: Review Summary header reflects active view

The Review Summary header SHALL reflect whether flagged-only or all-tips view is active.

#### Scenario: All-tips header copy

- **WHEN** all-tips view is active
- **THEN** the Review Summary header uses localized all-tips title copy including the deck surface label

#### Scenario: Flagged-only header copy unchanged

- **WHEN** flagged-only view is active and at least one Card is flagged
- **THEN** the Review Summary header keeps the existing flagged-count copy

### Requirement: Core Review Summary actions remain available

Toggling views SHALL NOT remove deck retake or header back-to-home navigation.

#### Scenario: Retake remains in footer

- **WHEN** the Review Summary footer is in resting state (not retake confirmation)
- **THEN** **Refazer deck** / **Retake deck** remains available in both flagged-only and all-tips views

#### Scenario: Header back navigates home

- **WHEN** the user activates the header back control
- **THEN** the app navigates to Home
- **AND** this behavior is unchanged by the active view mode

#### Scenario: Retake confirmation hides toggle

- **WHEN** the user enters retake confirmation in the footer
- **THEN** the all-tips toggle actions are not shown until confirmation is canceled or completed

