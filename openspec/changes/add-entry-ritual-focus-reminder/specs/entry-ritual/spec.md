## MODIFIED Requirements

### Requirement: Reveal step controls focus timing
The system SHALL place one pre-reveal ritual state between Entry Ritual availability and any revealed Next Focus. That pre-reveal state SHALL show one facedown ritual card and SHALL NOT compute or preserve a Next Focus before the user reveals it. Leaving the ritual before reveal SHALL behave as recompute-on-next-visit behavior. After reveal, the ritual SHALL offer only `Remind me later` and `completed`. The `Remind me later` action SHALL attempt to schedule a same-day Focus Reminder for the current Daily Focus Lock and SHALL return the user to the normal Deck Catalog only when reminder scheduling succeeds. If reminder scheduling does not succeed, the system SHALL keep the user on the current Ritual Focus Surface.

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

#### Scenario: User schedules a reminder after reveal
- **WHEN** the user revealed a Next Focus
- **AND** the current Daily Focus Lock is active
- **AND** reminder scheduling succeeds
- **THEN** the system leaves the ritual
- **AND** the system returns the user to the normal Deck Catalog
- **AND** the same Daily Focus Lock remains active for the rest of the local day

#### Scenario: Reminder scheduling fails after reveal
- **WHEN** the user revealed a Next Focus
- **AND** the current Daily Focus Lock is active
- **AND** reminder scheduling does not succeed
- **THEN** the system stays on the current Ritual Focus Surface
- **AND** the system does not exit to the Deck Catalog

#### Scenario: No eligible candidate remains at reveal time
- **WHEN** the facedown ritual card is visible
- **AND** the user reveals it
- **AND** no eligible flagged-for-improvement Card remains at reveal time
- **THEN** the system shows the No-Focus State

### Requirement: Daily Focus Lock preserves same-day focus commitment
Revealing the ritual card SHALL create a Daily Focus Lock for the revealed Next Focus for the rest of the user's current local day. While the lock is active, reopening the Entry Ritual SHALL resume the same revealed focus card immediately instead of returning to the facedown ritual state or recomputing. While a Daily Focus Lock is active and the ritual focus surface is visible, the system SHALL show countdown text for the remaining lock time until the next local day boundary. That countdown SHALL be based on the user's current local time, SHALL reflect the current remaining same-day lock time, and SHALL appear again when the same locked focus is resumed later that day. The system SHALL NOT show that countdown when no Daily Focus Lock is active. If the source Assessment Deck later stops being currently visible during that same day, the active lock SHALL still keep the same Next Focus. If the locked card is no longer an openable Card, the system SHALL end the lock and return to the normal unlocked Entry Ritual starting state so the user can reveal another Next Focus. The Daily Focus Lock SHALL expire at the next local day boundary. When a Focus Reminder is scheduled from the locked focus, the lock SHALL remain active until the normal lock-ending conditions occur. When the Daily Focus Lock ends for any reason, the system SHALL cancel any pending Focus Reminder for that lock.

#### Scenario: Active same-day focus shows a countdown
- **WHEN** a Daily Focus Lock is active
- **AND** the revealed ritual focus card is visible
- **THEN** the system shows countdown text for the remaining lock time until the next local day boundary
- **AND** the countdown matches the current remaining same-day lock time

#### Scenario: Countdown is absent without an active lock
- **WHEN** no Daily Focus Lock is active
- **THEN** the system does not show the same-day lock countdown

#### Scenario: User returns after scheduling a reminder
- **WHEN** the user revealed a Next Focus earlier in the same local day
- **AND** the Daily Focus Lock is still active
- **AND** the user scheduled a Focus Reminder for that lock
- **THEN** reopening the Entry Ritual later the same day resumes the same revealed focus card immediately
- **AND** the resumed focus surface shows the remaining same-day lock countdown
- **AND** the resumed focus surface may show a passive Focus Reminder Hint for the active reminder

#### Scenario: Source deck visibility changes during the same day
- **WHEN** a Daily Focus Lock is active
- **AND** the source Assessment Deck of the locked Next Focus stops being currently visible
- **THEN** the system keeps the active lock on that same Next Focus for the rest of the day

#### Scenario: Locked card is no longer openable
- **WHEN** a Daily Focus Lock is active
- **AND** the locked Next Focus is no longer an openable Card
- **THEN** the system ends the Daily Focus Lock
- **AND** the system cancels any pending Focus Reminder for that lock
- **AND** the system returns to the normal unlocked Entry Ritual starting state
- **AND** the system does not show a dedicated unavailability message

#### Scenario: Local day boundary passes while the focus surface is open
- **WHEN** a Daily Focus Lock is active
- **AND** the revealed ritual focus card is visible
- **AND** the next local day boundary passes
- **THEN** the system ends the Daily Focus Lock
- **AND** the system cancels any pending Focus Reminder for that lock
- **AND** the system stops showing the expired countdown
- **AND** the system returns to the normal unlocked Entry Ritual starting state using current eligible evidence

#### Scenario: User returns after the local day boundary
- **WHEN** a user previously revealed a Next Focus on an earlier local day
- **AND** no current same-day Daily Focus Lock remains
- **THEN** the system returns to the pre-reveal ritual state using current eligible evidence
- **AND** the remembered last started Next Focus has reset for repetition-guard purposes

## ADDED Requirements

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
