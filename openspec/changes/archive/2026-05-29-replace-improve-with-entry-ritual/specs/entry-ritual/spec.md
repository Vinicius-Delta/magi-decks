## ADDED Requirements

### Requirement: Entry Ritual unlocks once from enough flagged evidence
The system SHALL keep the Entry Ritual unavailable until latest saved progress for currently visible Assessment Decks contains at least 3 flagged-for-improvement Cards that are still openable. Before the first unlock, the system SHALL show a visible locked state with one recovery action back to the Deck Catalog. After the threshold has been met once, the Entry Ritual SHALL remain available on later visits and SHALL NOT relock when eligible flagged-card evidence drops.

#### Scenario: User opens Entry Ritual before first unlock
- **WHEN** the Entry Ritual has never been unlocked
- **AND** fewer than 3 openable flagged-for-improvement Cards exist in latest saved progress for currently visible Assessment Decks
- **THEN** the system shows the locked Entry Ritual state
- **AND** the state explains that more flagged evidence is needed
- **AND** the state includes one action that returns the user to the Deck Catalog

#### Scenario: User returns after the threshold was met once
- **WHEN** the Entry Ritual was previously unlocked
- **AND** fewer than 3 eligible flagged-for-improvement Cards currently remain
- **THEN** the system does not relock the Entry Ritual

### Requirement: Entry Ritual chooses one Next Focus from eligible cards
The system SHALL choose exactly one Next Focus from latest saved progress of currently visible Assessment Decks using only flagged-for-improvement Cards that are still openable. The system SHALL present the Next Focus directly, SHALL NOT use Diagnostic Pattern categories, and SHALL NOT require an explanation of why the card was chosen. The system SHALL use the Focus Repetition Guard by choosing the first eligible flagged-for-improvement Card in current Deck Catalog order that is not the remembered last started Next Focus, and SHALL repeat the remembered card only when no other eligible flagged Cards remain. The remembered last started Next Focus SHALL update only on `start now` and SHALL reset only at the next local day boundary.

#### Scenario: Eligible cards exist and no alternative is needed
- **WHEN** the Entry Ritual is available
- **AND** one or more eligible flagged-for-improvement Cards exist
- **AND** the first eligible Card in current Deck Catalog order is not the remembered last started Next Focus
- **THEN** the system presents that Card as the Next Focus
- **AND** the system does not show Diagnostic Pattern categories
- **AND** the system does not require an explanation before confirmation

#### Scenario: Another eligible card exists after the remembered last started focus
- **WHEN** the Entry Ritual is available
- **AND** the first eligible Card in current Deck Catalog order matches the remembered last started Next Focus
- **AND** another eligible flagged-for-improvement Card exists
- **THEN** the system skips the remembered card
- **AND** the system presents the next eligible Card in current Deck Catalog order as the Next Focus

#### Scenario: Saved progress still flags an unavailable card
- **WHEN** a Card remains flagged-for-improvement in latest saved progress
- **AND** that Card is not currently openable
- **AND** another flagged-for-improvement Card is currently openable
- **THEN** the system skips the unavailable Card
- **AND** the system chooses the openable flagged-for-improvement Card using the normal ordering rule

### Requirement: Next Focus Confirmation controls timing only
The system SHALL place one lightweight Next Focus Confirmation between the Entry Ritual recommendation and any focused work. The confirmation SHALL offer only `start now` and `later`. Choosing `later`, leaving the confirmation without choosing, or otherwise abandoning the confirmation SHALL NOT preserve the shown Next Focus and SHALL behave as recompute-on-next-visit behavior.

#### Scenario: User chooses start now
- **WHEN** the Entry Ritual presents a Next Focus
- **AND** the user chooses `start now`
- **THEN** the system opens a focused one-card work surface for that Next Focus
- **AND** the system does not drop the user into the full deck flow

#### Scenario: User chooses later
- **WHEN** the Entry Ritual presents a Next Focus
- **AND** the user chooses `later`
- **THEN** the system returns the user to the normal Deck Catalog
- **AND** the shown Next Focus is not preserved for the next Entry Ritual visit

#### Scenario: User leaves confirmation without choosing
- **WHEN** the Entry Ritual presents a Next Focus
- **AND** the user exits or dismisses the confirmation without choosing either action
- **THEN** the system treats that exit as equivalent to choosing `later`

### Requirement: Daily Focus Lock preserves same-day focus commitment
Choosing `start now` SHALL create a Daily Focus Lock for the chosen Next Focus for the rest of the user’s current local day. While the lock is active, reopening the Entry Ritual SHALL resume the same focused one-card work surface immediately instead of recomputing. If the source Assessment Deck later stops being currently visible during that same day, the active lock SHALL still keep the same Next Focus. If the locked card is no longer an openable Card, the system SHALL end the lock and return to the normal unlocked Entry Ritual starting state so the user can pick another Next Focus. The Daily Focus Lock SHALL expire at the next local day boundary.

#### Scenario: User reopens Entry Ritual later the same day
- **WHEN** the user started a Next Focus earlier in the same local day
- **AND** the Daily Focus Lock is still active
- **THEN** reopening the Entry Ritual resumes the same focused one-card work surface immediately

#### Scenario: Source deck visibility changes during the same day
- **WHEN** a Daily Focus Lock is active
- **AND** the source Assessment Deck of the locked Next Focus stops being currently visible
- **THEN** the system keeps the active lock on that same Next Focus for the rest of the day

#### Scenario: Locked card is no longer openable
- **WHEN** a Daily Focus Lock is active
- **AND** the locked Next Focus is no longer an openable Card
- **THEN** the system ends the Daily Focus Lock
- **AND** the system returns to the normal unlocked Entry Ritual starting state
- **AND** the system does not show a dedicated unavailability message

#### Scenario: User returns after the local day boundary
- **WHEN** a user previously started a Next Focus on an earlier local day
- **AND** no current same-day Daily Focus Lock remains
- **THEN** the system recomputes the Entry Ritual from current eligible evidence
- **AND** the remembered last started Next Focus has reset for repetition-guard purposes

### Requirement: Completion ends active focus when progress clears the card
If saved progress updates make the locked Next Focus no longer flagged-for-improvement, the system SHALL end the Daily Focus Lock immediately and show a dedicated Focus Completion Screen. The Focus Completion Screen SHALL stop at celebration, SHALL offer no new Next Focus, and SHALL return the user to the normal Deck Catalog.

#### Scenario: User saves progress that clears the locked card
- **WHEN** a Daily Focus Lock is active
- **AND** saved progress updates make the locked Next Focus no longer flagged-for-improvement
- **THEN** the system immediately ends the lock
- **AND** the system immediately shows the Focus Completion Screen

#### Scenario: User leaves the completion screen
- **WHEN** the Focus Completion Screen is visible
- **AND** the user continues past the celebration
- **THEN** the system returns the user to the normal Deck Catalog
- **AND** the system does not offer a new Next Focus from that screen

### Requirement: No-Focus State handles unlocked visits without eligible candidates
After the Entry Ritual has been unlocked, if no eligible flagged-for-improvement Cards remain and no Daily Focus Lock is active, the system SHALL show a No-Focus State. This SHALL apply both when no flagged cards remain at all and when flagged saved progress exists but every flagged card is currently unavailable. The No-Focus State SHALL include one continue action that returns the user to the normal Deck Catalog.

#### Scenario: No eligible candidates remain after unlock
- **WHEN** the Entry Ritual was previously unlocked
- **AND** no eligible flagged-for-improvement Cards remain
- **AND** no Daily Focus Lock is active
- **THEN** the system shows the No-Focus State
- **AND** the state includes one continue action back to the Deck Catalog

#### Scenario: Flagged cards exist but none are openable
- **WHEN** the Entry Ritual was previously unlocked
- **AND** one or more Cards remain flagged-for-improvement in saved progress
- **AND** none of those flagged Cards are currently openable
- **AND** no Daily Focus Lock is active
- **THEN** the system shows the No-Focus State

