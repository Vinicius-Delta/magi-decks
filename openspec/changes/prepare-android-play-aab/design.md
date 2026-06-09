## Context

This change is the second-stage Android publishing proposal for MAGI Decks. The first stage, `prepare-android-apk-testing`, is expected to validate an installable APK on devices before this change moves the release toward Google Play.

Current state:

- App: `MAGI Decks`
- Android package: `com.magi.decks`
- App version: `1.0.0`
- Android `versionCode`: `1`
- Native Android project exists under `GapAssessment/android/`
- No `eas.json` was found
- Current release signing uses the debug keystore
- No privacy policy file was found
- Store assets exist, but screenshots may be web captures rather than final native Android screenshots
- The app is local-only and offline-first; no backend, auth, analytics, monetization, or remote sync is in scope
- Focus Lens reminders use `expo-notifications`, so notification permissions and SDK behavior must be disclosed and tested

Google Play publishing requires an Android App Bundle (`.aab`) signed with production credentials. New phone apps and updates must target Android 15 / API 35+ from August 31, 2025, so the implementation must verify the target SDK from a fresh generated artifact rather than assuming config intent.

## Goals / Non-Goals

**Goals:**

- Produce a signed production `.aab` suitable for first Play Console upload.
- Replace debug release signing with a production signing path compatible with Play App Signing.
- Verify app identity, package, version name, version code, target SDK, and output path from generated release artifacts.
- Prepare Play Console pre-review materials, including privacy policy, Data safety answers, notification disclosures, and third-party SDK review.
- Prepare final store listing and Android screenshot handoff without claiming web captures are final native screenshots unless verified.
- Preserve the local-only, offline-first product model.

**Non-Goals:**

- Do not produce or validate the APK testing artifact; that belongs to `prepare-android-apk-testing`.
- Do not claim a debug-signed APK is publishable.
- Do not add backend services, user accounts, analytics, monetization, remote sync, or cloud backup.
- Do not change Assessment Deck, Card ID, Review Summary, or Focus Lens product behavior unless required for Play compliance.
- Do not hand-edit generated deck files.

## Decisions

### Use a local Gradle AAB build as the primary release path

Use the existing native Android project to produce `bundleRelease` output and document the exact `.aab` path. This matches the current repo shape because there is already an Android project and no `eas.json`.

Alternative considered: add EAS Build and Submit as the primary path. EAS is useful for managed credentials and remote submission, but adding it before the local release path is proven would expand operational scope. This change can add or document EAS only if implementation chooses it explicitly; it is not required for apply readiness.

### Move release signing off the debug keystore

Release builds must use production signing credentials. The implementation should support Play App Signing setup: create or reference an upload keystore, keep secrets out of source control, and configure Gradle to read signing values from local/CI properties or environment variables.

Alternative considered: keep the debug signing config until Play Console upload. This is rejected because it produces an artifact that must not be presented as publishable.

### Verify release metadata from generated artifacts

The implementation must verify `applicationId`, package name, version name, version code, signing state, and target SDK from the generated `.aab` or its extracted manifest metadata. Config files alone are not enough evidence because Gradle, Expo prebuild output, or native project drift can change release output.

Alternative considered: rely on `app.json` and `build.gradle` inspection only. This is insufficient for Play release readiness.

### Keep compliance materials aligned with local-only behavior

Privacy policy and Data safety answers must state the real behavior: local device storage for progress/preferences/reminders, no account, no backend sync, no analytics, no monetization, and no remote collection introduced by this change. Third-party SDK behavior must still be reviewed and disclosed where Play requires it.

Alternative considered: write generic privacy copy. This is rejected because Play Data safety answers must match actual SDK and runtime behavior.

### Treat final native screenshots as a release gate or explicit handoff item

Existing screenshot assets can seed store work, but final Play listing assets must be verified as native Android captures or explicitly marked as manual handoff before submission.

Alternative considered: accept current web captures as final. This is rejected unless the implementation proves they meet Play listing expectations and product accuracy.

## Risks / Trade-offs

- Production signing credentials can leak if committed to the repo -> Keep keystores and passwords out of source control; use local files, environment variables, or CI secrets.
- Play target SDK may lag even if Expo SDK is current -> Verify target SDK from the fresh `.aab` and fail the release checklist if below API 35.
- Data safety answers can become inaccurate when SDKs change -> Review installed dependencies and generated permissions during release checks.
- Notification permission copy can overpromise behavior -> Disclose Focus Lens reminders as local notifications and verify denied/unsupported permission paths.
- Store screenshots may not represent native Android UI -> Require final native screenshot verification or record manual handoff before submission.
- EAS absence can make remote submit unavailable -> Keep local AAB build path primary; document EAS as optional follow-up if Play submission automation is desired.

## Migration Plan

1. Complete `prepare-android-apk-testing` and use its findings as input.
2. Configure production release signing without committing secrets.
3. Add or update the release command that produces the signed `.aab`.
4. Generate a fresh `.aab` and verify package, version, signing, and target SDK from the artifact.
5. Prepare privacy policy, Data safety answers, notification disclosure, and third-party SDK review notes.
6. Prepare Play listing and screenshot handoff.
7. Run release checks and Play Console pre-review before uploading.

Rollback strategy: keep APK testing and debug builds separate from the Play AAB path. If AAB release setup fails, do not ship a debug-signed release artifact; revert only the AAB-specific signing/build documentation or configuration from this change.

## Open Questions

- Will the team use local Gradle upload signing only, or add EAS Build/Submit after the first Play upload?
- Where should the privacy policy live: repo-hosted static page, existing website, or Play Console-linked hosted URL?
- Should final native Android screenshots be generated by automation in this change, or handled as a manual release checklist item?
- What exact next `versionCode` should be used if APK testing consumes `versionCode` 1 before Play upload?
