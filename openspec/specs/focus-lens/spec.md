# focus-lens Specification

## Purpose

Define top-level Focus Lens flow: unlock, reveal, lock, reminder, completion, and no-focus states.
## Requirements
### Requirement: Focus Lens unlocks once from enough flagged evidence
The system SHALL keep Focus Lens unavailable until latest saved progress for currently visible Assessment Decks contains at least 1 openable flagged-for-improvement Card and at least 1 completed visible Assessment Deck. Before first unlock, the system SHALL show a visible locked state with one recovery action back to Deck Catalog. After the threshold is met once, Focus Lens SHALL stay available and SHALL NOT relock when eligible evidence drops.

#### Scenario: User opens focus lens before first unlock
- **WHEN** Focus Lens has never been unlocked
- **AND** fewer than 1 openable flagged-for-improvement Card exists in latest saved progress for currently visible Assessment Decks
- **THEN** the system shows the locked state
- **AND** explains that the user needs one completed deck and one flagged card
- **AND** includes one action back to Deck Catalog

#### Scenario: User returns after prior unlock
- **WHEN** Focus Lens was previously unlocked
- **AND** fewer than 1 eligible flagged-for-improvement Card remains
- **THEN** the system does not relock Focus Lens

### Requirement: Entry Ritual chooses one Next Focus from eligible cards
The system SHALL choose exactly one Next Focus from latest saved progress of currently visible Assessment Decks using only flagged-for-improvement Cards that are still openable. The system SHALL compute Next Focus only at reveal time, SHALL NOT use Diagnostic Pattern categories, and SHALL NOT require an explanation. The system SHALL use Focus Repetition Guard: choose the first eligible flagged-for-improvement Card in current Deck Catalog order that is not the remembered last started Next Focus, and repeat the remembered card only when no other eligible flagged Cards remain. The remembered last started Next Focus SHALL update on reveal and reset only at the next local day boundary.

#### Scenario: First eligible card is valid
- **WHEN** Focus Lens is available
- **AND** one or more eligible flagged-for-improvement Cards exist at reveal time
- **AND** the first eligible Card in current Deck Catalog order is not the remembered last started Next Focus
- **THEN** the system reveals that Card as Next Focus
- **AND** shows no Diagnostic Pattern categories
- **AND** requires no explanation before reveal

#### Scenario: Another eligible card exists after remembered focus
- **WHEN** the user reveals the focus card
- **AND** the first eligible Card matches the remembered last started Next Focus
- **AND** another eligible flagged-for-improvement Card exists
- **THEN** the system skips the remembered card
- **AND** reveals the next eligible Card in Deck Catalog order

#### Scenario: Saved progress still flags unavailable card
- **WHEN** the user reveals the focus card
- **AND** a flagged-for-improvement Card is not currently openable
- **AND** another flagged-for-improvement Card is openable
- **THEN** the system skips the unavailable Card
- **AND** reveals the openable Card using normal ordering

### Requirement: Reveal step controls focus timing
The system SHALL place one pre-reveal Focus Lens state between Focus Lens availability and any revealed Next Focus. That state SHALL show one facedown focus card and SHALL NOT compute or preserve Next Focus before reveal. Leaving before reveal SHALL preserve nothing and recompute on next visit. After reveal, Focus Lens SHALL offer only `Remind me later` and `completed`. `Remind me later` SHALL try to schedule a same-day Focus Reminder for the current Daily Focus Lock and SHALL return the user to Deck Catalog only when scheduling succeeds. If scheduling fails, the system SHALL stay on the current Focus Lens surface.

#### Scenario: User leaves before reveal
- **WHEN** Focus Lens is available
- **AND** the facedown focus card is visible
- **AND** the user exits without revealing
- **THEN** the system does not compute Next Focus
- **AND** does not preserve same-day focus
- **AND** next visit recomputes from latest saved progress

#### Scenario: User reveals the focus card
- **WHEN** Focus Lens is available
- **AND** the facedown focus card is visible
- **AND** the user reveals it
- **THEN** the system computes exactly one Next Focus at that moment
- **AND** shows the revealed focus card
- **AND** does not drop the user into full deck flow

#### Scenario: No eligible candidate remains
- **WHEN** the facedown focus card is visible
- **AND** the user reveals it
- **AND** no eligible flagged-for-improvement Card remains
- **THEN** the system shows No-Focus State

### Requirement: Daily Focus Lock preserves same-day focus commitment
Revealing the focus card SHALL create a Daily Focus Lock for the revealed Next Focus until the next local day boundary. While active, reopening Focus Lens SHALL resume the same revealed focus card immediately instead of returning to pre-reveal or recomputing. While active and the focus surface is visible, the system SHALL show countdown text for remaining time until next local day boundary. The countdown SHALL use current local time, reflect real remaining lock time, and appear again when resumed later that day. The system SHALL NOT show that countdown when no Daily Focus Lock is active. If source Assessment Deck later stops being currently visible, the active lock SHALL still keep the same Next Focus for the rest of the day. If the locked card is no longer openable, the system SHALL end the lock and return to normal unlocked Focus Lens start state. Scheduling a Focus Reminder SHALL NOT end the lock.

#### Scenario: Active focus shows countdown
- **WHEN** a Daily Focus Lock is active
- **AND** the revealed focus card is visible
- **THEN** the system shows countdown text until next local day boundary
- **AND** countdown matches current remaining lock time

#### Scenario: No countdown without active lock
- **WHEN** no Daily Focus Lock is active
- **THEN** the system shows no same-day lock countdown

#### Scenario: User schedules reminder after reveal
- **WHEN** a Daily Focus Lock is active
- **AND** the user taps `Remind me later`
- **AND** reminder scheduling succeeds
- **THEN** the system returns to Deck Catalog
- **AND** reopening Focus Lens later that day resumes the same focus card
- **AND** resumed focus shows remaining countdown

#### Scenario: Source deck visibility changes
- **WHEN** a Daily Focus Lock is active
- **AND** the source Assessment Deck stops being currently visible
- **THEN** the system keeps the same Next Focus for the rest of the day

#### Scenario: Locked card is no longer openable
- **WHEN** a Daily Focus Lock is active
- **AND** the locked Next Focus is no longer openable
- **THEN** the system ends the lock
- **AND** returns to normal unlocked Focus Lens start state
- **AND** shows no dedicated unavailability message

#### Scenario: Day boundary passes while focus is open
- **WHEN** a Daily Focus Lock is active
- **AND** the revealed focus card is visible
- **AND** the next local day boundary passes
- **THEN** the system ends the lock
- **AND** stops showing expired countdown
- **AND** returns to normal unlocked Focus Lens start using current evidence

#### Scenario: User returns after day boundary
- **WHEN** a user revealed a Next Focus on an earlier local day
- **AND** no current Daily Focus Lock remains
- **THEN** the system returns to pre-reveal using current evidence
- **AND** the remembered last started Next Focus has reset

### Requirement: Focus Reminder schedules same-day return to a locked focus
The system SHALL let the user choose `Remind me later` from a revealed Focus Lens surface to schedule one same-day Focus Reminder for the current Daily Focus Lock. On supported reminder platforms, the system SHALL choose the longest valid delay from `3h`, `1h`, `30m`, `15m`, then `5m` that still fires before the next local day boundary. If a Focus Reminder already exists for the same lock, the system SHALL replace it instead of stacking another reminder. The system SHALL request notification permission when needed. If permission is denied, the system SHALL stay on the current Focus Lens surface and show `Reminders are off for this app.`. If the platform does not support reminders, the system SHALL stay on the current Focus Lens surface and show `Reminders aren't available`. If no fallback delay remains, the system SHALL stay on the current Focus Lens surface and show there is not much time left today. After successful scheduling or replacement, the system SHALL return to Deck Catalog and show a time-specific Focus Reminder Toast in the user's local time format. A resumed locked Focus Lens surface MAY show a passive Focus Reminder Hint while the reminder is active.

#### Scenario: First reminder uses longest valid fallback
- **WHEN** the user taps `Remind me later`
- **AND** reminders are supported
- **AND** permission is available
- **AND** at least one fallback delay lands before next local day boundary
- **THEN** the system schedules one Focus Reminder using the longest valid fallback
- **AND** returns to Deck Catalog
- **AND** shows a Focus Reminder Toast with scheduled local time

#### Scenario: Existing reminder is replaced
- **WHEN** a Focus Reminder already exists for the current Daily Focus Lock
- **AND** the user taps `Remind me later` again on the same locked focus
- **AND** scheduling succeeds
- **THEN** the system cancels the earlier reminder for that lock
- **AND** schedules one replacement reminder
- **AND** shows a Focus Reminder Toast with replacement local time

#### Scenario: Permission denied
- **WHEN** the user taps `Remind me later`
- **AND** reminder permission is denied or denied on request
- **THEN** the system does not schedule a Focus Reminder
- **AND** stays on the current Focus Lens surface
- **AND** shows `Reminders are off for this app.`

#### Scenario: Unsupported platform
- **WHEN** the user taps `Remind me later`
- **AND** the current platform does not support reminders
- **THEN** the system does not schedule a Focus Reminder
- **AND** stays on the current Focus Lens surface
- **AND** shows `Reminders aren't available`

#### Scenario: Not enough time remains today
- **WHEN** the user taps `Remind me later`
- **AND** fewer than 5 minutes remain before next local day boundary
- **THEN** the system does not schedule a Focus Reminder
- **AND** stays on the current Focus Lens surface
- **AND** tells the user there is not much time left today

#### Scenario: User reopens locked focus after scheduling
- **WHEN** a Focus Reminder exists for the current Daily Focus Lock
- **AND** the user reopens Focus Lens before that lock ends
- **THEN** the system resumes the locked Focus Lens surface
- **AND** may show a passive Focus Reminder Hint

#### Scenario: User opens a live reminder
- **WHEN** the user taps a delivered Focus Reminder
- **AND** the associated Daily Focus Lock is still active
- **THEN** the system opens Focus Lens
- **AND** resumes the locked Focus Lens surface for that same Next Focus

#### Scenario: User opens a stale reminder
- **WHEN** the user taps a delivered Focus Reminder
- **AND** the associated Daily Focus Lock is no longer active
- **THEN** the system opens Focus Lens
- **AND** shows the current normal Focus Lens state instead of reviving expired focus

### Requirement: Completion ends active focus when progress clears the card
Choosing `completed` on a revealed Focus Lens focus SHALL write `ja-fiz` directly to saved progress for that Card, end the active Daily Focus Lock, and show a dedicated congratulation animation. If saved progress outside Focus Lens makes the locked Next Focus no longer flagged-for-improvement, the system SHALL end the lock immediately and show the same completion outcome. The completion outcome SHALL stop at celebration, SHALL offer no new Next Focus during celebration, and SHALL automatically continue on Focus Lens by re-resolving the next Focus Lens snapshot after the celebration dwell period.

#### Scenario: User completes revealed focus
- **WHEN** a Daily Focus Lock is active
- **AND** the revealed focus card is visible
- **AND** the user chooses `completed`
- **THEN** the system writes `ja-fiz` to saved progress for that Card
- **AND** ends the lock immediately
- **AND** shows a congratulation animation immediately

#### Scenario: Saved progress clears locked card outside focus lens
- **WHEN** a Daily Focus Lock is active
- **AND** saved progress updates make the locked Next Focus no longer flagged-for-improvement
- **THEN** the system ends the lock immediately
- **AND** shows the same completion outcome

#### Scenario: Completion auto-continues on Focus Lens
- **WHEN** the completion outcome is visible
- **AND** the completion reveal animation has settled
- **AND** the celebration dwell period elapses
- **THEN** the system transitions out of the completion outcome
- **AND** the system remains on Focus Lens
- **AND** the system re-resolves the next Focus Lens snapshot without navigating to Deck Catalog
- **AND** the next state is `pre-reveal` when eligible flagged-for-improvement Cards remain
- **AND** the next state is `no-focus` when no eligible candidates remain

#### Scenario: Completion preview does not auto-continue
- **WHEN** the completion outcome is shown in Focus Lens preview or screenshot mode
- **THEN** the system does not auto-dismiss or auto-reload the completion outcome

### Requirement: No-Focus State handles unlocked visits without eligible candidates
After Focus Lens has been unlocked, if no eligible flagged-for-improvement Cards remain and no Daily Focus Lock is active, the system SHALL show No-Focus State. This applies both when no flagged cards remain at all and when flagged saved progress exists but every flagged card is unavailable. No-Focus State SHALL include one continue action back to Deck Catalog.

#### Scenario: No eligible candidates remain after unlock
- **WHEN** Focus Lens was previously unlocked
- **AND** no eligible flagged-for-improvement Cards remain
- **AND** no Daily Focus Lock is active
- **THEN** the system shows No-Focus State
- **AND** includes one continue action back to Deck Catalog

#### Scenario: Flagged cards exist but none are openable
- **WHEN** Focus Lens was previously unlocked
- **AND** one or more Cards remain flagged-for-improvement in saved progress
- **AND** none are currently openable
- **AND** no Daily Focus Lock is active
- **THEN** the system shows No-Focus State

### Requirement: Entry Ritual focus surfaces use imperative titles
The system SHALL render recommended and resumed same-day focus cards in Focus Lens with the localized imperative follow-up variant, not the interrogative assessment variant.

#### Scenario: User reveals a next focus
- **WHEN** the user reveals a Next Focus in Focus Lens
- **THEN** the card title uses the localized imperative follow-up form
- **AND** source deck, tip, steps, and actions remain unchanged

#### Scenario: User resumes locked focus later same day
- **WHEN** a Daily Focus Lock is active and the user reopens Focus Lens
- **THEN** the resumed focus title uses the same localized imperative follow-up form
- **AND** does not fall back to interrogative assessment title

### Requirement: Deck progress header visibility
Focus Lens SHALL render the multi-segment deck progress header only in pre-reveal, no-focus, or completion states. The system SHALL hide it during locked, loading, error, and focus states.

#### Scenario: Header visible during pre-reveal
- **WHEN** Focus Lens snapshot status is `pre-reveal`
- **THEN** the deck progress header is visible

#### Scenario: Header visible during no-focus
- **WHEN** Focus Lens snapshot status is `no-focus`
- **THEN** the deck progress header is visible

#### Scenario: Header visible during completion
- **WHEN** Focus Lens snapshot status is `completion`
- **THEN** the deck progress header is visible

#### Scenario: Header hidden during locked state
- **WHEN** Focus Lens snapshot status is `locked`
- **THEN** the deck progress header is not visible

#### Scenario: Header hidden during loading state
- **WHEN** Focus Lens is loading data
- **THEN** the deck progress header is not visible

#### Scenario: Header hidden during focus state
- **WHEN** Focus Lens snapshot status is `focus`
- **THEN** the deck progress header is not visible

**Note:** During cinematic reveal animation from `pre-reveal` to `focus`, the progress header SHALL fade out using existing `stageExitProgress` over 150ms.

### Requirement: Entry Ritual reuses shared production primitives where they match ritual surfaces
The system SHALL render Entry Ritual with shared card, button, segmented progress, and deck theme primitives wherever those primitives match the ritual surface being displayed. Ritual-specific reveal, lock, reminder, focus, and completion behavior SHALL remain owned by Entry Ritual.

#### Scenario: Entry Ritual renders a reusable action or surface
- **WHEN** Entry Ritual renders an action, state card, stacked paper surface, deck progress segment, or focus review card that matches a shared production primitive
- **THEN** the screen uses the shared primitive or a component conforming to its contract
- **AND** Daily Focus Lock, reveal timing, reminder scheduling, completion handling, and no-focus behavior remain unchanged

#### Scenario: Entry Ritual renders a ritual-specific surface
- **WHEN** Entry Ritual renders a facedown card, lock ribbon, cinematic reveal, countdown, or reminder-specific affordance that does not match a shared primitive
- **THEN** the ritual-specific implementation may remain local
- **AND** it still uses shared tokens and deck themes where applicable

### Requirement: Entry Ritual uses centralized deck themes
The system SHALL obtain Entry Ritual deck progress and focus-card deck tinting from the shared deck theme module. Entry Ritual SHALL NOT define a separate production deck theme map for `curriculo`, `portfolio`, or `linkedin`.

#### Scenario: Entry Ritual renders deck progress
- **WHEN** Entry Ritual renders multi-deck progress or a revealed focus card
- **THEN** deck-specific colors come from the shared deck theme source
- **AND** progress calculation and eligible focus selection remain unchanged

