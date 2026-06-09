## ADDED Requirements

### Requirement: Privacy policy handoff
The system SHALL provide a privacy policy handoff for Google Play that reflects MAGI Decks' local-only, offline-first behavior.

#### Scenario: Privacy policy matches product behavior
- **WHEN** the privacy policy is prepared for Play listing
- **THEN** it states that user progress, preferences, Focus Lens state, and reminder state are stored locally on device unless future approved changes add remote behavior

#### Scenario: Missing privacy policy blocks release
- **WHEN** no privacy policy URL or handoff artifact is available
- **THEN** the Play release checklist remains incomplete

### Requirement: Data safety answers
The system SHALL provide Data safety answers that match actual app behavior and installed third-party SDK behavior.

#### Scenario: Local-only behavior is represented
- **WHEN** Data safety answers are prepared
- **THEN** they reflect no backend account, no remote sync, no analytics collection, no monetization, and no intentional user data transmission introduced by this change

#### Scenario: Third-party SDK behavior is reviewed
- **WHEN** Data safety answers are prepared
- **THEN** Expo, React Native, notification, storage, audio, haptics, localization, and other installed SDK behavior is reviewed for required Play disclosure

### Requirement: Notification disclosure and permission behavior
The system SHALL disclose and test Focus Lens local reminders and notification permission behavior for Play readiness.

#### Scenario: Reminder permission is disclosed
- **WHEN** Play compliance handoff is prepared
- **THEN** it identifies Focus Lens reminders as local notifications and explains why notification permission is requested

#### Scenario: Permission denial remains functional
- **WHEN** notification permission is denied or unavailable during release testing
- **THEN** the app remains usable and shows the expected Focus Reminder Denied Toast or Focus Reminder Unsupported Toast

### Requirement: Permission review
The system SHALL review generated Android permissions before Play handoff and SHALL document whether each permission is required or removable.

#### Scenario: Permissions are justified
- **WHEN** the generated Android manifest is reviewed
- **THEN** each declared permission is either justified by current app behavior or tracked for removal before Play submission

#### Scenario: Unexpected permission blocks handoff
- **WHEN** the generated Android manifest includes a permission that cannot be justified for current app behavior
- **THEN** the Play release checklist fails until it is removed or explicitly approved
