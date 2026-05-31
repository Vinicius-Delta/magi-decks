## MODIFIED Requirements

### Requirement: Daily Focus Lock preserves same-day focus commitment
Revealing the ritual card SHALL create a Daily Focus Lock for the revealed Next Focus for the rest of the user's current local day. While the lock is active, reopening the Entry Ritual SHALL resume the same revealed focus card immediately instead of returning to the facedown ritual state or recomputing. While a Daily Focus Lock is active and the ritual focus surface is visible, the system SHALL show countdown text for the remaining lock time until the next local day boundary. That countdown SHALL be based on the user's current local time, SHALL reflect the current remaining same-day lock time, and SHALL appear again when the same locked focus is resumed later that day. The system SHALL NOT show that countdown when no Daily Focus Lock is active. If the source Assessment Deck later stops being currently visible during that same day, the active lock SHALL still keep the same Next Focus. If the locked card is no longer an openable Card, the system SHALL end the lock and return to the normal unlocked Entry Ritual starting state so the user can reveal another Next Focus. The Daily Focus Lock SHALL expire at the next local day boundary. Choosing `later` after reveal SHALL leave the ritual while keeping the same active lock for the rest of the day.

#### Scenario: Active same-day focus shows a countdown
- **WHEN** a Daily Focus Lock is active
- **AND** the revealed ritual focus card is visible
- **THEN** the system shows countdown text for the remaining lock time until the next local day boundary
- **AND** the countdown matches the current remaining same-day lock time

#### Scenario: Countdown is absent without an active lock
- **WHEN** no Daily Focus Lock is active
- **THEN** the system does not show the same-day lock countdown

#### Scenario: User chooses later after reveal
- **WHEN** the user revealed a Next Focus earlier in the same local day
- **AND** the Daily Focus Lock is still active
- **AND** the user chooses `later`
- **THEN** the system returns the user to the normal Deck Catalog
- **AND** reopening the Entry Ritual later the same day resumes the same revealed focus card immediately
- **AND** the resumed focus surface shows the remaining same-day lock countdown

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

#### Scenario: Local day boundary passes while the focus surface is open
- **WHEN** a Daily Focus Lock is active
- **AND** the revealed ritual focus card is visible
- **AND** the next local day boundary passes
- **THEN** the system ends the Daily Focus Lock
- **AND** the system stops showing the expired countdown
- **AND** the system returns to the normal unlocked Entry Ritual starting state using current eligible evidence

#### Scenario: User returns after the local day boundary
- **WHEN** a user previously revealed a Next Focus on an earlier local day
- **AND** no current same-day Daily Focus Lock remains
- **THEN** the system returns to the pre-reveal ritual state using current eligible evidence
- **AND** the remembered last started Next Focus has reset for repetition-guard purposes
