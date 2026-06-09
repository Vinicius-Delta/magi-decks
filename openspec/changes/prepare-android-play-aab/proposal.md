## Why

MAGI Decks needs a second-stage Android publishing path that is suitable for Google Play after the separate APK testing change validates the app on real devices. A debug-signed APK is not publishable; Play release readiness requires a signed Android App Bundle, verified package/version metadata, target SDK evidence, privacy/Data safety materials, and final store handoff checks.

## What Changes

- Add a Google Play release path that produces a signed `.aab`, not an APK.
- Add production signing credential setup using the Play App Signing path or equivalent production keystore flow.
- Add verification for `MAGI Decks`, `com.magi.decks`, version `1.0.0`, `versionCode` 1 or the approved next release values.
- Add target SDK verification from the fresh generated Android artifact, including Android 15 / API 35+ compliance for new phone apps and updates after August 31, 2025.
- Add Play Console pre-review checklist coverage before production submission.
- Add privacy policy and Data safety handoff requirements that match the local-only, offline-first product and disclose third-party SDK behavior.
- Add final store listing and Android screenshot asset handoff requirements, while allowing final native screenshots to remain manual if not implemented by this change.
- Keep backend, auth, analytics, monetization, remote sync, and cloud backup out of scope.

## Capabilities

### New Capabilities

- `android-play-aab-release`: Defines the Google Play-ready Android App Bundle build, signing, metadata, target SDK, and pre-review requirements.
- `android-play-compliance-handoff`: Defines the privacy policy, Data safety, notification disclosure, and third-party SDK review requirements for Play release readiness.
- `android-store-asset-handoff`: Defines final Play listing and Android screenshot asset handoff requirements for the release package.

### Modified Capabilities

- None.

## Impact

- Affected app areas: `GapAssessment/app.json`, Android Gradle release configuration, Android manifest/generated manifest review, and any release scripts or docs needed to produce and locate the `.aab`.
- Affected release operations: signing credentials, Play App Signing setup, Play Console pre-review, target SDK verification, version/package verification, and final upload handoff.
- Affected policy artifacts: privacy policy, Data safety answers, notification disclosure, third-party SDK disclosure, and store listing asset checklist.
- No product behavior changes are intended. The app remains local-only and offline-first with no backend, auth, analytics, monetization, or remote sync.
