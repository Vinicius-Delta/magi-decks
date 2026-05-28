## Purpose

User-facing Improve behavior: access gating, Review-style presentation of flagged Cards from latest local progress, and a single clear empty state after unlock.

## Requirements

### Requirement: Improve remains visible but is gated until saved progress exists
The system SHALL keep the `Melhorar` / `Improve` destination visible in top-level navigation. The system SHALL block entry to Improve until the current user/session has at least one saved answer in a visible First-Class Deck. When blocked, the system SHALL keep the user on the current screen and SHALL show a direct toast message that explains how to unlock Improve.

#### Scenario: User taps Improve before any answer is saved
- **WHEN** the Improve destination is visible
- **AND** no visible First-Class Deck has any saved answer
- **AND** the user taps Improve
- **THEN** the system does not open the Improve screen
- **AND** the system keeps the current screen active
- **AND** the system shows a toast instructing the user to answer at least one Card to unlock Improve

### Requirement: Improve uses latest local flagged Cards
The system SHALL build Improve from the current user/session's latest local saved progress for visible First-Class Decks only. The system SHALL include only answered Cards whose latest saved response is `preciso-melhorar`. The system SHALL match saved answers by Card ID and SHALL preserve Deck Catalog order plus original Card order within each source Assessment Deck.

#### Scenario: User opens Improve after saving flagged answers
- **WHEN** at least one visible First-Class Deck has a saved answer
- **AND** one or more answered Cards have latest saved response `preciso-melhorar`
- **THEN** Improve includes only those flagged answered Cards
- **AND** Improve excludes unanswered future Cards
- **AND** Improve excludes hidden, removed, archived, and non-first-class deck content
- **AND** Improve orders Cards by Deck Catalog order and original Card order within each deck

### Requirement: Improve uses the Review-style stacked card pattern
The system SHALL present flagged Cards using the same stacked expandable card pattern used by the Review screen when Improve contains at least one Card. Improve SHALL remain read-only and SHALL reveal `dica` and `passos` inline inside the expanded Card instead of using a bottom sheet. Improve SHALL NOT show Review-only retake controls, completed-deck visuals, or deck-specific completion actions.

#### Scenario: User opens Improve with flagged Cards present
- **WHEN** Improve contains one or more flagged Cards
- **THEN** the system renders a Review-style stacked list of expandable Cards
- **AND** each item shows the Card `affirmacao`
- **AND** expanding an item reveals `dica` and `passos` inline
- **AND** the screen remains read-only
- **AND** the screen does not open a bottom sheet for Card detail
- **AND** the screen does not show retake or completion controls

### Requirement: Improve identifies each Card's source deck
The system SHALL show the Source Deck Title for each Improve item because Improve aggregates flagged Cards across multiple decks. The system SHALL preserve Deck Catalog order plus original Card order within each deck even when Cards from multiple decks appear in one Review-style list.

#### Scenario: User reads flagged Cards from multiple decks
- **WHEN** Improve contains flagged Cards from more than one visible First-Class Deck
- **THEN** each Improve item shows its Source Deck Title
- **AND** the list preserves Deck Catalog order
- **AND** Cards within each source deck preserve original Card order
- **AND** the system does not regroup the list by severity or recency

### Requirement: Improve uses one clear empty state after unlock
The system SHALL show a single empty Improve state after Improve is unlocked and no latest saved progress contains Cards flagged for improvement. The system SHALL NOT show a separate unstarted Improve screen once access gating is in place.

#### Scenario: User opens unlocked Improve with no flagged Cards
- **WHEN** at least one visible First-Class Deck has a saved answer
- **AND** no latest saved progress contains a Card with response `preciso-melhorar`
- **THEN** the system opens Improve
- **AND** the system shows the clear empty state
- **AND** the system does not show a separate unstarted Improve state
