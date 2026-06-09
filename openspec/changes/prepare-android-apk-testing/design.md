## Context

`GapAssessment/` is an Expo React Native app for MAGI Decks. The product is local-only and offline-first, with Focus Lens reminders implemented through `expo-notifications` in `GapAssessment/src/notifications/focusLensReminder.ts`.

The current Android APK state is inconsistent:

- `GapAssessment/app.json` declares Android package `com.magi.decks`, version `1.0.0`, and `versionCode` `1`.
- `GapAssessment/android/app/build.gradle` currently also declares `applicationId 'com.magi.decks'`, `versionName "1.0.0"`, and `versionCode 1`.
- The observed release output is `GapAssessment/android/app/build/outputs/apk/release/MAGI v0.1.apk`.
- The observed `output-metadata.json` reports `applicationId` `com.gapassessment.app`, even though the current app package is `com.magi.decks`.
- `GapAssessment/scripts/build-android-release.ps1` expects `android\app\build\outputs\apk\release\app-release.apk`.
- The release build signs with the debug keystore. That is acceptable only for internal APK testing, not for Google Play.
- `app.json` includes `expo-font`, `expo-localization`, and `expo-audio` plugins, but not `expo-notifications`.
- The Android manifest currently includes `INTERNET`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `SYSTEM_ALERT_WINDOW`, and `VIBRATE`, which need audit against expected local-only behavior.

## Goals / Non-Goals

**Goals:**

- Produce a fresh, installable Android APK for internal device testing.
- Make the APK artifact path and filename deterministic for handoff.
- Verify package and version metadata match `GapAssessment/app.json`.
- Keep signing clearly marked as internal/test-only when using the debug keystore.
- Configure native notification support needed by Focus Lens reminder testing.
- Audit Android permissions and record whether each permission is needed, removed, or deferred with rationale.
- Preserve local-only, offline-first product behavior.

**Non-Goals:**

- Do not prepare Google Play submission.
- Do not generate or configure `.aab` output.
- Do not introduce production signing credentials, Play Console metadata, Data safety answers, privacy policy work, EAS submit, backend services, auth, analytics, cloud sync, Redux, or Zustand.

## Decisions

### Decision: Use APK-only release testing as the first milestone

The implementation SHALL keep `assembleRelease` APK generation as the Android testing path. AAB generation and Play-readiness belong to a separate change.

Alternative considered: prepare APK and AAB together. Rejected because Play readiness adds signing, privacy, Data safety, store assets, and Console work that would slow down real-device testing.

### Decision: Treat Gradle metadata as the source for locating the raw APK

The release script SHOULD read `android/app/build/outputs/apk/release/output-metadata.json` after Gradle completes and use its `elements[0].outputFile` to locate the built APK instead of assuming `app-release.apk`.

Alternative considered: force Gradle to always emit `app-release.apk`. Rejected because metadata-based lookup is more resilient to configured output names such as `MAGI v0.1.apk`.

### Decision: Copy the raw APK to a deterministic handoff path

The release workflow SHOULD copy the verified APK to a stable handoff location such as `GapAssessment/dist/android/magi-decks-test-v<versionName>-vc<versionCode>.apk`. The script MAY also print the raw Gradle output path for debugging, but the deterministic path is the user-facing test artifact.

Alternative considered: hand off the Gradle output directly. Rejected because current output naming is already inconsistent with script expectations.

### Decision: Validate metadata before declaring success

The release workflow SHALL compare `output-metadata.json` with `GapAssessment/app.json` for `applicationId`, `versionName`, and `versionCode`. A mismatch SHALL fail the APK handoff so stale artifacts are not mistaken for current builds.

Alternative considered: rely on filename and modified time only. Rejected because the existing stale output already has misleading metadata.

### Decision: Keep debug keystore signing only for internal testing

Debug-keystore release signing MAY remain for the APK testing change, but scripts or documentation SHALL identify the artifact as internal/test-only and not Play-ready.

Alternative considered: require production signing now. Rejected because production signing belongs with Play/AAB readiness and would block APK device testing.

### Decision: Configure notifications explicitly

The app config SHALL include the `expo-notifications` plugin or equivalent native configuration so Focus Lens reminder behavior can be tested in the APK. The smoke test SHALL cover permission request, Android channel creation, reminder scheduling, and reminder response routing.

Alternative considered: leave notifications to autolinking only. Rejected because native notification behavior is part of the APK acceptance check.

### Decision: Audit permissions instead of assuming generated defaults are correct

Implementation SHALL inspect generated Android permissions and either remove permissions that are not needed for local-only MAGI Decks behavior or document why they remain for APK testing.

Alternative considered: postpone permission review until Play submission. Rejected because device testing should reflect expected product behavior before store hardening.

## Risks / Trade-offs

- Metadata may still reference stale outputs -> fail on package/version mismatch and require a clean rebuild before handoff.
- Debug-keystore signing can be mistaken for production readiness -> print and document internal/test-only status wherever the APK path is reported.
- Removing a generated permission may break a module unexpectedly -> audit one permission at a time and run `release:check` plus device smoke tests.
- Notification behavior differs by Android version and permission state -> include both granted and denied permission paths in smoke notes when possible.
- Deterministic artifact copies can hide the raw Gradle path -> print both raw and handoff paths after a successful build.

## Migration Plan

1. Update Android app config/build script logic for APK testing.
2. Run `npm run release:check` from `GapAssessment/`.
3. Build a fresh APK with the APK workflow.
4. Validate metadata against `app.json`.
5. Copy the APK to the deterministic handoff path.
6. Install on an Android device or emulator and run Focus Lens reminder smoke testing.
7. Record permission audit notes and internal/test-only signing status.

Rollback is simple: revert the APK testing script/config changes. No user data migration is involved.

## Open Questions

- Which physical Android device and Android version will be the primary smoke-test target?
- Should the deterministic handoff path include only versioned APKs, or also maintain a `latest` copy for convenience?
