## Purpose

Read-only cross-deck collection of answered Cards flagged for improvement from latest local saved progress.

## Requirements

### Requirement: Improvement Collection uses latest local progress from visible First-Class Decks
The system SHALL build the Improvement Collection from the current user/session's latest local saved progress for currently visible First-Class Decks. For the first version, the visible First-Class Deck set SHALL be the Assessment Decks shown in the localized Deck Catalog. The Improvement Collection SHALL NOT depend on server sync, account sync, multi-user aggregation, archived results, hidden decks, removed decks, or non-first-class decks.

#### Scenario: User opens Improve with current local progress
- **WHEN** the user opens the Improve destination
- **THEN** the system reads latest local saved progress for visible First-Class Decks
- **AND** the system does not read archived results
- **AND** the system does not require a server account or network sync

#### Scenario: A deck is not visible in the Deck Catalog
- **WHEN** an Assessment Deck is hidden, removed, or not first-class
- **THEN** that Assessment Deck does not contribute Cards to the Improvement Collection

### Requirement: Improvement Collection includes only flagged answered Cards
The system SHALL include only answered Cards whose latest saved response is `preciso-melhorar`. The system SHALL include flagged answered Cards from incomplete Assessment Decks and completed Assessment Decks. The system SHALL NOT include unanswered future Cards from incomplete Assessment Decks.

#### Scenario: Incomplete deck has flagged answered Cards
- **WHEN** a visible First-Class Deck has saved progress but is incomplete
- **AND** one or more answered Cards have latest saved response `preciso-melhorar`
- **THEN** those answered Cards appear in the Improvement Collection
- **AND** unanswered future Cards from that Assessment Deck do not appear

#### Scenario: Flagged Card is changed to confirmed
- **WHEN** a Card previously saved as `preciso-melhorar` is later saved as confirmed inside its Assessment Deck
- **THEN** that Card is removed from the Improvement Collection after latest saved progress is loaded

### Requirement: Improvement Collection matches saved answers by Card ID
The system SHALL match saved answers to Cards by Card ID. The system SHALL NOT identify saved answers by card position, carousel index, Diagnostic Prompt text, or localized display text.

#### Scenario: Card position changes but Card ID remains stable
- **WHEN** saved progress exists for a Card ID
- **AND** the Card appears at a different position in the source Assessment Deck content
- **THEN** the saved answer still maps to that Card by Card ID

### Requirement: Improvement Collection uses Deck-Ordered Collection ordering
The system SHALL present Improvement Collection Cards as a Deck-Ordered Collection. Source Assessment Decks SHALL be ordered by Deck Catalog order, and Cards within each source Assessment Deck SHALL preserve original Card order. The system SHALL NOT order Cards by completion time, severity, or flagged time. Assessment Decks with no flagged Cards SHALL be omitted from the carousel.

#### Scenario: Multiple decks have flagged Cards
- **WHEN** more than one visible First-Class Deck contributes flagged Cards
- **THEN** the Improvement Collection presents source decks in Deck Catalog order
- **AND** Cards from each source deck appear in original Card order

#### Scenario: A deck has no flagged Cards
- **WHEN** a visible First-Class Deck has latest saved progress with no Cards flagged for improvement
- **THEN** that Assessment Deck does not appear as an empty carousel section

### Requirement: Improvement Collection renders read-only full Card content
The system SHALL render each Improvement Collection Card as read-only content. Each Card SHALL show its Source Deck Title and full Card content: `affirmacao`, `dica`, and `passos`. The system SHALL NOT provide controls to mark a Card as improved and SHALL NOT provide a source-deck jump action in the first version.

#### Scenario: User reviews a collected Card
- **WHEN** the Improvement Collection contains a flagged Card
- **THEN** the Card shows the Source Deck Title for its Assessment Deck
- **AND** the Card shows `affirmacao`
- **AND** the Card shows `dica`
- **AND** the Card shows `passos`
- **AND** the Card has no control to mark it as improved
- **AND** the Card has no action that jumps to its source Assessment Deck

### Requirement: Improvement Collection shows distinct blank states
The system SHALL show the Unstarted Improvement State when the Improvement Collection is opened before any Assessment Deck has local saved progress. The system SHALL show the Clear Improvement State when at least one Assessment Deck has local saved progress and no latest saved progress contains Cards flagged for improvement.

#### Scenario: User opens Improve before any diagnostic history
- **WHEN** no visible First-Class Deck has local saved progress
- **AND** the user opens the Improve destination
- **THEN** the system shows the Unstarted Improvement State

#### Scenario: User opens Improve with clear saved progress
- **WHEN** at least one visible First-Class Deck has local saved progress
- **AND** no latest saved progress contains a Card with response `preciso-melhorar`
- **THEN** the system shows the Clear Improvement State

### Requirement: Improvement Collection uses non-looping Carousel Navigation
The system SHALL present collected Cards in a carousel when at least one Card is included. Carousel Navigation SHALL support swipe or drag gestures and keyboard arrow navigation. The carousel SHALL stop at the first and last Card, SHALL NOT loop infinitely, SHALL NOT auto-rotate, and SHALL NOT show visible next or previous buttons. Carousel position persistence is optional only if it is trivial to implement without additional persistence complexity.

#### Scenario: User navigates the carousel by gesture
- **WHEN** the Improvement Collection has multiple Cards
- **AND** the user swipes or drags the carousel
- **THEN** the carousel moves to the adjacent Card when navigation is available
- **AND** the carousel stops at the first and last Card

#### Scenario: User navigates the carousel by keyboard
- **WHEN** the Improvement Collection has multiple Cards
- **AND** the user presses a keyboard arrow key
- **THEN** the carousel moves to the adjacent Card when navigation is available
- **AND** the carousel stops at the first and last Card

#### Scenario: User views carousel controls
- **WHEN** the Improvement Collection renders the carousel
- **THEN** no visible next button is shown
- **AND** no visible previous button is shown
- **AND** the carousel does not auto-rotate
- **AND** the carousel does not loop infinitely
