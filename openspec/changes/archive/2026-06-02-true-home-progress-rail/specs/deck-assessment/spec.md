## MODIFIED Requirements

### Requirement: Home screen deck progress rail uses ordered fill with deck-corresponding tones
The system SHALL render one top-header progress segment per deck on `EntryRitual` and SHALL NOT render the old HomeScreen footer rail. `EntryRitual` SHALL provide a Home-like top header row whose centered slot occupies the same vertical position Home uses for its title, and the rail SHALL occupy that centered slot. Each segment SHALL fill proportionally using that deck's own confirmed saved progress ratio of `ja-fiz/total`, independent of progress recorded in other decks. Each segment SHALL use the corresponding deck color family for its position and SHALL expose two status tones: a stronger tone only when every card in the deck is confirmed `ja-fiz`, and a softer tone for a partially confirmed deck. Each segment SHALL keep a neutral idle track, and decks with zero confirmed cards SHALL render with no visible fill even when one or more cards are answered `preciso-melhorar`.

#### Scenario: User starts a non-first deck before the first deck
- **WHEN** the user records progress in a later deck while an earlier ordered deck remains untouched
- **THEN** the later deck's Entry Ritual header segment renders a partial proportional fill based on its own confirmed `ja-fiz/total` ratio
- **AND** the earlier untouched deck remains an idle track with no visible fill

#### Scenario: User has completed at least one deck and is progressing to next
- **WHEN** one deck is fully confirmed with `ja-fiz` responses and another deck has only some cards confirmed
- **THEN** the fully confirmed deck's Entry Ritual header segment renders at full width using its corresponding strong tone
- **AND** the partially confirmed deck's Entry Ritual header segment renders at partial width using its corresponding soft tone
- **AND** decks with no confirmed cards remain neutral idle tracks

#### Scenario: User answers a card as needs-work
- **WHEN** a deck has one or more saved `preciso-melhorar` responses and zero saved `ja-fiz` responses
- **THEN** that deck's Entry Ritual header segment remains an idle track with no visible fill
- **AND** the deck can still remain otherwise answered or completed outside the rail

#### Scenario: User opens Entry Ritual
- **WHEN** the user opens `EntryRitual` in any ritual state
- **THEN** the screen shows a Home-like top header row before the countdown banner or state card
- **AND** the progress rail is centered in the same vertical slot Home uses for its title
- **AND** HomeScreen no longer shows the footer rail
