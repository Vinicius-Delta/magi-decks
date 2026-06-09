## ADDED Requirements

### Requirement: APK testing remains separate from Play publishing

The system SHALL provide an Android APK testing workflow that is explicitly internal/test-only and SHALL NOT represent the artifact as Google Play-ready. The workflow SHALL NOT require `.aab` generation, production signing credentials, Play Console setup, Data safety answers, privacy policy work, EAS submit, backend services, auth, analytics, or cloud sync.

#### Scenario: Tester requests Android APK

- **WHEN** the Android testing workflow is run
- **THEN** the system builds and reports an APK artifact
- **AND** the system does not require an `.aab`
- **AND** the system identifies the artifact as internal/test-only

#### Scenario: Play publishing remains future work

- **WHEN** the APK testing workflow completes
- **THEN** the handoff notes state that Google Play and `.aab` readiness remain out of scope

### Requirement: APK build runs release checks before handoff

The system SHALL run `npm run release:check` from `GapAssessment/` before producing the default APK handoff, unless the caller explicitly uses an existing skip mechanism for local iteration. The handoff SHALL NOT be considered successful when release checks fail.

#### Scenario: Release checks pass

- **WHEN** `npm run release:check` passes
- **AND** the Android release build succeeds
- **THEN** the system may continue to APK metadata verification and handoff

#### Scenario: Release checks fail

- **WHEN** `npm run release:check` fails
- **THEN** the system stops the default APK handoff
- **AND** no fresh APK is reported as ready for testing

### Requirement: APK artifact path is deterministic

The system SHALL produce or copy the verified APK to a deterministic handoff path under `GapAssessment/`, using package/version metadata in the filename or accompanying output. The system SHALL report the deterministic handoff path after a successful build and SHALL NOT rely only on the raw Gradle output name.

#### Scenario: Gradle output name differs from expected script name

- **WHEN** Gradle emits an APK named something other than `app-release.apk`
- **AND** `output-metadata.json` identifies that APK
- **THEN** the system locates the actual APK from metadata
- **AND** copies or reports it through the deterministic handoff path

#### Scenario: APK file is missing

- **WHEN** Gradle completes
- **AND** the APK named by `output-metadata.json` does not exist
- **THEN** the system fails the handoff
- **AND** reports that no installable APK was found

### Requirement: APK metadata matches app configuration

The system SHALL verify the fresh APK metadata against `GapAssessment/app.json` before handoff. The APK `applicationId` SHALL match Android package `com.magi.decks`, `versionName` SHALL match Expo version, and `versionCode` SHALL match Android version code.

#### Scenario: Metadata matches current app config

- **WHEN** `output-metadata.json` reports `applicationId` `com.magi.decks`
- **AND** its `versionName` and `versionCode` match `GapAssessment/app.json`
- **THEN** the APK may be handed off for testing

#### Scenario: Metadata is stale or mismatched

- **WHEN** `output-metadata.json` reports an application ID such as `com.gapassessment.app`
- **OR** its version name or version code differs from `GapAssessment/app.json`
- **THEN** the system fails the APK handoff
- **AND** reports the mismatch so the stale build cannot be installed by mistake

### Requirement: APK signing status is clear

The system SHALL allow debug-keystore signing only for internal APK testing and SHALL clearly label that signing mode as not Play-ready. The system SHALL NOT require production signing credentials for this change.

#### Scenario: APK uses debug keystore

- **WHEN** the release APK is signed with the debug keystore
- **THEN** the system may hand it off for internal testing
- **AND** the handoff notes state that the APK is not Play-ready

#### Scenario: Production signing is absent

- **WHEN** no production keystore is configured
- **THEN** the APK testing workflow still remains valid
- **AND** Play/AAB signing remains future work

### Requirement: Focus Lens reminders are configured and smoke-tested

The system SHALL include native notification configuration needed by `expo-notifications` for Focus Lens reminders in the Android APK. APK testing SHALL include a smoke test for permission request, Android reminder channel creation, same-day reminder scheduling, and notification response routing back to Focus Lens behavior.

#### Scenario: Reminder permission is granted

- **WHEN** a tester reveals a Focus Lens Next Focus in the APK
- **AND** grants notification permission if requested
- **AND** chooses the Focus Reminder Action
- **THEN** the app schedules a same-day Focus Reminder
- **AND** creates or uses the Android Focus Lens reminder channel

#### Scenario: Reminder notification is opened

- **WHEN** a scheduled Focus Reminder notification is opened
- **THEN** the app routes to the current Focus Lens reminder response behavior
- **AND** does not require network access, auth, or analytics

#### Scenario: Reminder permission is denied

- **WHEN** the tester denies notification permission
- **AND** chooses the Focus Reminder Action
- **THEN** the app does not schedule a reminder
- **AND** shows the existing denied-reminder behavior

### Requirement: Android permissions are audited for local-only testing

The system SHALL audit Android permissions in the APK against MAGI Decks' local-only, offline-first behavior. Each observed permission SHALL be removed when unnecessary or recorded with a short rationale when retained for testing.

#### Scenario: Permission is unnecessary

- **WHEN** a permission is present in the generated Android manifest
- **AND** no app feature or required Expo module needs it for APK testing
- **THEN** the implementation removes the permission or configures Android generation to exclude it

#### Scenario: Permission remains

- **WHEN** a permission remains in the APK
- **THEN** the permission audit notes identify the permission
- **AND** explain why it remains for the APK testing build

#### Scenario: Offline-first behavior is tested

- **WHEN** the APK is installed on a device in airplane mode
- **THEN** Deck Catalog, Assessment Deck progress, Review Summary, Focus Lens, and local persistence work without login or network access
