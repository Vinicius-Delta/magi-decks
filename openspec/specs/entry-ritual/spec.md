# entry-ritual Specification

## Purpose

Top-level next-focus recommendation flow: ritual unlock, facedown reveal, one Next Focus at reveal time, Daily Focus Lock, in-ritual completion, and no-focus behavior.
## Requirements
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
The system SHALL choose exactly one Next Focus from latest saved progress of currently visible Assessment Decks using only flagged-for-improvement Cards that are still openable. The system SHALL compute that Next Focus only when the user reveals the ritual card, SHALL NOT use Diagnostic Pattern categories, and SHALL NOT require an explanation of why the card was chosen. The system SHALL use the Focus Repetition Guard by choosing the first eligible flagged-for-improvement Card in current Deck Catalog order that is not the remembered last started Next Focus, and SHALL repeat the remembered card only when no other eligible flagged Cards remain. The remembered last started Next Focus SHALL update when the user reveals the ritual card and SHALL reset only at the next local day boundary.

#### Scenario: Eligible cards exist and no alternative is needed
- **WHEN** the Entry Ritual is available
- **AND** one or more eligible flagged-for-improvement Cards exist at reveal time
- **AND** the first eligible Card in current Deck Catalog order is not the remembered last started Next Focus
- **THEN** the system reveals that Card as the Next Focus
- **AND** the system does not show Diagnostic Pattern categories
- **AND** the system does not require an explanation before reveal

#### Scenario: Another eligible card exists after the remembered last started focus
- **WHEN** the Entry Ritual is available
- **AND** the user reveals the ritual card
- **AND** the first eligible Card in current Deck Catalog order matches the remembered last started Next Focus
- **AND** another eligible flagged-for-improvement Card exists
- **THEN** the system skips the remembered card
- **AND** the system reveals the next eligible Card in current Deck Catalog order as the Next Focus

#### Scenario: Saved progress still flags an unavailable card
- **WHEN** the user reveals the ritual card
- **AND** a Card remains flagged-for-improvement in latest saved progress
- **AND** that Card is not currently openable
- **AND** another flagged-for-improvement Card is currently openable
- **THEN** the system skips the unavailable Card
- **AND** the system reveals the openable flagged-for-improvement Card using the normal ordering rule

### Requirement: Reveal step controls focus timing
The system SHALL place one pre-reveal ritual state between Entry Ritual availability and any revealed Next Focus. That pre-reveal state SHALL show one facedown ritual card and SHALL NOT compute or preserve a Next Focus before the user reveals it. Leaving the ritual before reveal SHALL behave as recompute-on-next-visit behavior. After reveal, the ritual SHALL offer only `Remind me later` and `completed`. The `Remind me later` action SHALL attempt to schedule a same-day Focus Reminder for the current Daily Focus Lock and SHALL return the user to the normal Deck Catalog only when reminder scheduling succeeds. If reminder scheduling does not succeed, the system SHALL stay on the current Ritual Focus Surface.

#### Scenario: User leaves before revealing
- **WHEN** the Entry Ritual is available
- **AND** the facedown ritual card is visible
- **AND** the user exits without revealing it
- **THEN** the system does not compute a Next Focus
- **AND** the system does not preserve a same-day ritual focus
- **AND** the next Entry Ritual visit recomputes from latest saved progress

#### Scenario: User reveals the ritual card
- **WHEN** the Entry Ritual is available
- **AND** the facedown ritual card is visible
- **AND** the user reveals it
- **THEN** the system computes exactly one Next Focus at that moment
- **AND** the system shows the revealed focus card
- **AND** the system does not drop the user into the full deck flow

#### Scenario: No eligible candidate remains at reveal time
- **WHEN** the facedown ritual card is visible
- **AND** the user reveals it
- **AND** no eligible flagged-for-improvement Card remains at reveal time
- **THEN** the system shows the No-Focus State

### Requirement: Daily Focus Lock preserves same-day focus commitment
Revealing the ritual card SHALL create a Daily Focus Lock for the revealed Next Focus for the rest of the user's current local day. While the lock is active, reopening the Entry Ritual SHALL resume the same revealed focus card immediately instead of returning to the facedown ritual state or recomputing. While a Daily Focus Lock is active and the ritual focus surface is visible, the system SHALL show countdown text for the remaining lock time until the next local day boundary. That countdown SHALL be based on the user's current local time, SHALL reflect the current remaining same-day lock time, and SHALL appear again when the same locked focus is resumed later that day. The system SHALL NOT show that countdown when no Daily Focus Lock is active. If the source Assessment Deck later stops being currently visible during that same day, the active lock SHALL still keep the same Next Focus. If the locked card is no longer an openable Card, the system SHALL end the lock and return to the normal unlocked Entry Ritual starting state so the user can reveal another Next Focus. The Daily Focus Lock SHALL expire at the next local day boundary. When a Focus Reminder is scheduled from the locked focus, the lock SHALL remain active until the normal lock-ending conditions occur.

#### Scenario: Active same-day focus shows a countdown
- **WHEN** a Daily Focus Lock is active
- **AND** the revealed ritual focus card is visible
- **THEN** the system shows countdown text for the remaining lock time until the next local day boundary
- **AND** the countdown matches the current remaining same-day lock time

#### Scenario: Countdown is absent without an active lock
- **WHEN** no Daily Focus Lock is active
- **THEN** the system does not show the same-day lock countdown

#### Scenario: User schedules a reminder after reveal
- **WHEN** the user revealed a Next Focus earlier in the same local day
- **AND** the Daily Focus Lock is still active
- **AND** the user taps `Remind me later`
- **AND** reminder scheduling succeeds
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

### Requirement: Focus Reminder schedules same-day return to a locked focus
The system SHALL let the user choose `Remind me later` from a revealed Ritual Focus Surface to schedule one same-day Focus Reminder for the current Daily Focus Lock. On supported reminder platforms, the system SHALL choose the longest available reminder delay from 3 hours, 1 hour, 30 minutes, 15 minutes, then 5 minutes that still fires before the next local day boundary. If a Focus Reminder already exists for the same Daily Focus Lock, the system SHALL replace the earlier scheduled reminder instead of stacking another reminder. The system SHALL request notification permission when needed before scheduling. If permission is denied, the system SHALL stay on the current Ritual Focus Surface and show `Reminders are off for this app.`. If the current platform does not support reminders, the system SHALL stay on the current Ritual Focus Surface and show `Reminders aren't available`. If no fallback delay remains before the local day boundary, the system SHALL stay on the current Ritual Focus Surface and show that there is not much time left today. After successful scheduling or replacement, the system SHALL return to the Deck Catalog and show a time-specific Focus Reminder Toast in the user's local time format. A resumed locked Ritual Focus Surface SHALL be allowed to show a passive Focus Reminder Hint while the reminder is still active.

#### Scenario: First reminder schedules with the longest valid fallback
- **WHEN** the user taps `Remind me later`
- **AND** the current platform supports reminders
- **AND** notification permission is available
- **AND** at least one fallback delay still lands before the next local day boundary
- **THEN** the system schedules one Focus Reminder using the longest valid fallback delay
- **AND** the system returns the user to the Deck Catalog
- **AND** the system shows a Focus Reminder Toast with the scheduled local time

#### Scenario: Existing reminder is replaced for the same lock
- **WHEN** a Focus Reminder already exists for the current Daily Focus Lock
- **AND** the user taps `Remind me later` again on the same locked focus
- **AND** reminder scheduling succeeds
- **THEN** the system cancels the earlier Focus Reminder for that same lock
- **AND** the system schedules one replacement Focus Reminder
- **AND** the system shows a Focus Reminder Toast with the replacement local time

#### Scenario: Permission is denied on reminder scheduling
- **WHEN** the user taps `Remind me later`
- **AND** reminder permission is denied or denied on request
- **THEN** the system does not schedule a Focus Reminder
- **AND** the system stays on the current Ritual Focus Surface
- **AND** the system shows `Reminders are off for this app.`

#### Scenario: Reminder platform is unsupported
- **WHEN** the user taps `Remind me later`
- **AND** the current platform does not support reminders
- **THEN** the system does not schedule a Focus Reminder
- **AND** the system stays on the current Ritual Focus Surface
- **AND** the system shows `Reminders aren't available`

#### Scenario: Not enough time remains today for any fallback delay
- **WHEN** the user taps `Remind me later`
- **AND** fewer than 5 minutes remain before the next local day boundary
- **THEN** the system does not schedule a Focus Reminder
- **AND** the system stays on the current Ritual Focus Surface
- **AND** the system tells the user there is not much time left today

#### Scenario: User reopens a locked focus after scheduling
- **WHEN** a Focus Reminder exists for the current Daily Focus Lock
- **AND** the user reopens the Entry Ritual before that lock ends
- **THEN** the system resumes the locked Ritual Focus Surface
- **AND** the system may show a passive Focus Reminder Hint for the active reminder

#### Scenario: User opens a live reminder
- **WHEN** the user taps a delivered Focus Reminder
- **AND** the associated Daily Focus Lock is still active
- **THEN** the system opens Entry Ritual
- **AND** the system resumes the locked Ritual Focus Surface for that same Next Focus

#### Scenario: User opens a stale reminder
- **WHEN** the user taps a delivered Focus Reminder
- **AND** the associated Daily Focus Lock is no longer active
- **THEN** the system opens Entry Ritual
- **AND** the system resolves and shows the current normal Entry Ritual state instead of reviving the expired focus

### Requirement: Completion ends active focus when progress clears the card
Choosing `completed` on a revealed ritual focus SHALL write `ja-fiz` directly to saved progress for that Card, SHALL end the active Daily Focus Lock, and SHALL show a dedicated congratulation animation. If saved progress updates outside the ritual make the locked Next Focus no longer flagged-for-improvement, the system SHALL end the Daily Focus Lock immediately and show the same completion outcome. The completion outcome SHALL stop at celebration, SHALL offer no new Next Focus, and SHALL return the user to the normal Deck Catalog.

#### Scenario: User completes the revealed ritual focus
- **WHEN** a Daily Focus Lock is active
- **AND** the revealed ritual focus card is visible
- **AND** the user chooses `completed`
- **THEN** the system writes `ja-fiz` to saved progress for that Card
- **AND** the system immediately ends the lock
- **AND** the system immediately shows a congratulation animation

#### Scenario: Saved progress clears the locked card outside the ritual
- **WHEN** a Daily Focus Lock is active
- **AND** saved progress updates make the locked Next Focus no longer flagged-for-improvement
- **THEN** the system immediately ends the lock
- **AND** the system immediately shows the completion outcome

#### Scenario: User leaves the completion outcome
- **WHEN** the completion outcome is visible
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

### Requirement: Entry Ritual focus surfaces use imperative titles
The system SHALL render the recommended focus card and the resumed same-day focus card using the card's localized imperative follow-up variant instead of the interrogative assessment variant. This requirement SHALL apply both before the user starts work immediately and when the same locked focus is resumed later that day.

#### Scenario: User reveals a next focus
- **WHEN** the user reveals a Next Focus in Entry Ritual
- **THEN** the revealed card title is shown in the localized imperative follow-up form
- **AND** the source deck, tip, steps, and action choices remain unchanged

#### Scenario: User resumes a locked focus later the same day
- **WHEN** a Daily Focus Lock is active and the user reopens Entry Ritual
- **THEN** the resumed focus card title is shown in the same localized imperative follow-up form
- **AND** the ritual does not fall back to the interrogative assessment title on the resumed focus surface

### Requirement: Deck progress header visibility

The Entry Ritual SHALL render the multi-segment deck progress header only when the ritual is in the pre-reveal, no-focus, or completion states. The system SHALL hide the progress header during the locked, loading, error, and focus states.

#### Scenario: Progress header is visible during pre-reveal

- **WHEN** the Entry Ritual snapshot status is `pre-reveal`
- **THEN** the deck progress header SHALL be visible

#### Scenario: Progress header is visible during no-focus

- **WHEN** the Entry Ritual snapshot status is `no-focus`
- **THEN** the deck progress header SHALL be visible

#### Scenario: Progress header is visible during completion

- **WHEN** the Entry Ritual snapshot status is `completion`
- **THEN** the deck progress header SHALL be visible

#### Scenario: Progress header is hidden during locked state

- **WHEN** the Entry Ritual snapshot status is `locked`
- **THEN** the deck progress header SHALL NOT be visible

#### Scenario: Progress header is hidden during loading state

- **WHEN** the Entry Ritual is loading data
- **THEN** the deck progress header SHALL NOT be visible

#### Scenario: Progress header is hidden during focus state

- **WHEN** the Entry Ritual snapshot status is `focus`
- **THEN** the deck progress header SHALL NOT be visible

  **Note:** During the cinematic reveal animation (from pre-reveal → focus), the progress header SHALL fade out using the existing `stageExitProgress` animated value over 150ms to avoid a hard cut.
