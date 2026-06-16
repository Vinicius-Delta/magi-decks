## MODIFIED Requirements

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
