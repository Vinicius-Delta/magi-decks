## ADDED Requirements

### Requirement: Production AAB build path
The system SHALL provide a documented release path that produces a production Android App Bundle (`.aab`) for Google Play and SHALL NOT present an APK as the publishable Play artifact.

#### Scenario: AAB build command succeeds
- **WHEN** the release build command is run for Google Play publishing
- **THEN** the build output is a `.aab` file with a documented path

#### Scenario: APK is not marked publishable
- **WHEN** release documentation or scripts describe Android publishing output
- **THEN** they identify APK output as testing-only and identify `.aab` output as the Play publishing artifact

### Requirement: Production release signing
The system SHALL sign the Play publishing `.aab` with production signing credentials compatible with Play App Signing and SHALL NOT use the debug keystore for the Play release artifact.

#### Scenario: Release signing uses production credentials
- **WHEN** the Play `.aab` is generated
- **THEN** the artifact is signed using the configured production upload key or Play-compatible production signing path

#### Scenario: Debug keystore is rejected for Play release
- **WHEN** release signing configuration still points to the debug keystore for the Play publishing build
- **THEN** the release checklist fails and no artifact is marked publishable

### Requirement: App identity and version verification
The system SHALL verify the Play `.aab` package, app name, version name, and version code against approved release values before handoff.

#### Scenario: Release metadata matches approved values
- **WHEN** the fresh `.aab` is inspected
- **THEN** the package is `com.magi.decks`, the app name is `MAGI Decks`, and the version name and version code match the approved release values

#### Scenario: Metadata mismatch blocks handoff
- **WHEN** the fresh `.aab` package, app name, version name, or version code differs from approved release values
- **THEN** the release checklist reports the mismatch and blocks Play handoff

### Requirement: Target SDK verification
The system SHALL verify the target SDK from a fresh generated Android artifact and SHALL require Android 15 / API 35 or newer for Google Play phone app readiness.

#### Scenario: Target SDK meets Play requirement
- **WHEN** the fresh `.aab` or extracted release metadata is inspected
- **THEN** the target SDK is API 35 or newer

#### Scenario: Target SDK is too low
- **WHEN** the fresh `.aab` or extracted release metadata reports target SDK below API 35
- **THEN** the release checklist fails and the artifact is not handed off for Play submission

### Requirement: Play Console pre-review gate
The system SHALL define a Play Console pre-review checklist for the `.aab` before production submission.

#### Scenario: Pre-review is complete
- **WHEN** the release is ready for Play handoff
- **THEN** the checklist confirms AAB upload readiness, signing readiness, package/version verification, target SDK verification, permissions review, policy materials, and store listing assets

#### Scenario: Pre-review has unresolved items
- **WHEN** any required Play Console pre-review item is incomplete
- **THEN** the release remains blocked from production submission
