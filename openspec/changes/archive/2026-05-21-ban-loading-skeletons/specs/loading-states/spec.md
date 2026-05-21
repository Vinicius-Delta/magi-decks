## ADDED Requirements

### Requirement: Navigational loading states avoid skeleton placeholders
The system SHALL NOT render skeleton cards, shimmer lines, fake content blocks, or other placeholder scaffolds on navigational screens while data is loading. Each loading screen SHALL use a neutral transition surface or blank container that preserves the screen background without pretending to be loaded content.

#### Scenario: Home screen is still loading
- **WHEN** the user opens the app and the home screen is still loading its data
- **THEN** the user sees a neutral loading surface instead of a skeleton deck or shimmer placeholder

#### Scenario: Card screen is still loading
- **WHEN** the user opens a deck and the card screen is still loading its data
- **THEN** the screen does not display placeholder cards, fake text rows, or shimmer lines

#### Scenario: Review screen is still loading
- **WHEN** the user opens the review screen and its data is still loading
- **THEN** the screen does not display a skeleton list or placeholder review items

### Requirement: Loading states do not interrupt screen transitions
The system SHALL keep loading states out of the visible handoff between screen exit and entry transitions. When a user moves between navigational screens, the destination screen SHALL either complete loading behind the transition or present only the neutral loading surface, without an interim scaffold frame.

#### Scenario: Intro transitions to home
- **WHEN** the user completes onboarding and navigates to the home screen
- **THEN** no skeleton or placeholder frame appears between the intro exit and the home entry transition

#### Scenario: Deck navigation remains clean
- **WHEN** the user opens a deck from home or returns to review from a deck
- **THEN** the navigation handoff remains continuous and does not flash placeholder content between screens
