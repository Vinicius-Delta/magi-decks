## ADDED Requirements

### Requirement: Improve remains visible but is gated until saved progress exists
The system SHALL keep the `Melhorar` / `Improve` destination visible in top-level navigation. The system SHALL block entry to Improve until the current user/session has at least one saved answer in a visible First-Class Deck. When blocked, the system SHALL keep the user on the current screen and SHALL show a direct toast message that explains how to unlock Improve.

#### Scenario: User taps Improve before any answer is saved
- **WHEN** the Improve destination is visible
- **AND** no visible First-Class Deck has any saved answer
- **AND** the user taps Improve
- **THEN** the system does not open the Improve screen
- **AND** the system keeps the current screen active
- **AND** the system shows a toast instructing the user to answer at least one Card to unlock Improve

### Requirement: Improve gallery uses latest local flagged Cards
The system SHALL build Improve from the current user/session's latest local saved progress for visible First-Class Decks only. The system SHALL include only answered Cards whose latest saved response is `preciso-melhorar`. The system SHALL match saved answers by Card ID and SHALL preserve Deck Catalog order plus original Card order within each source Assessment Deck.

#### Scenario: User opens Improve after saving flagged answers
- **WHEN** at least one visible First-Class Deck has a saved answer
- **AND** one or more answered Cards have latest saved response `preciso-melhorar`
- **THEN** Improve includes only those flagged answered Cards
- **AND** Improve excludes unanswered future Cards
- **AND** Improve excludes hidden, removed, archived, and non-first-class deck content
- **AND** Improve orders Cards by Deck Catalog order and original Card order within each deck

### Requirement: Improve shows a title-only masonry overview
The system SHALL present flagged Cards in a continuous masonry overview when Improve contains at least one Card. Each tile SHALL show only the Card `affirmacao` in collapsed form and SHALL include a top color highlight derived from the source deck theme. The masonry overview SHALL NOT show visible deck section headers or source deck subtitles on collapsed tiles.

#### Scenario: User scans Improve with flagged Cards present
- **WHEN** Improve contains one or more flagged Cards
- **THEN** the system renders a continuous masonry overview of compact tiles
- **AND** each tile shows the Card `affirmacao`
- **AND** each tile shows a top color highlight from the source deck theme
- **AND** the overview does not render visible deck section headers
- **AND** the overview does not render the Source Deck Title on collapsed tiles

### Requirement: Improve opens read-only Card detail in a bottom sheet
The system SHALL open a read-only bottom sheet when the user activates a masonry tile. The bottom sheet SHALL show the Source Deck Title, `affirmacao`, `dica`, and `passos` for the selected Card. The bottom sheet SHALL NOT provide in-sheet previous or next navigation, mark-as-improved controls, or source-deck jump actions.

#### Scenario: User opens a flagged Card from Improve
- **WHEN** the user activates a masonry tile in Improve
- **THEN** the system opens a bottom sheet for that Card
- **AND** the bottom sheet shows the Source Deck Title
- **AND** the bottom sheet shows `affirmacao`
- **AND** the bottom sheet shows `dica`
- **AND** the bottom sheet shows `passos`
- **AND** the bottom sheet has no previous or next Card controls
- **AND** the bottom sheet has no control to mark the Card as improved
- **AND** the bottom sheet has no action that jumps to the source Assessment Deck

### Requirement: Improve uses one clear empty state after unlock
The system SHALL show a single empty Improve state after Improve is unlocked and no latest saved progress contains Cards flagged for improvement. The system SHALL NOT show a separate unstarted Improve screen once access gating is in place.

#### Scenario: User opens unlocked Improve with no flagged Cards
- **WHEN** at least one visible First-Class Deck has a saved answer
- **AND** no latest saved progress contains a Card with response `preciso-melhorar`
- **THEN** the system opens Improve
- **AND** the system shows the clear empty state
- **AND** the system does not show a separate unstarted Improve state
