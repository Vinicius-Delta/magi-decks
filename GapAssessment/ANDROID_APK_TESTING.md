# Android APK Testing

This workflow is the first Android release milestone for `GapAssessment/`.

## Scope

- Internal/test-only APK first
- Fresh release APK handoff for real-device or emulator testing
- Local-only, offline-first behavior preserved

## Out Of Scope

- `.aab` generation
- Production signing
- Google Play Console setup
- Privacy policy and Data safety answers
- EAS submit
- Google Play readiness

## Commands

```bash
npm run build:android:release
```

Runs `release:check`, performs a clean Android release build, verifies package/version metadata against `app.json`, and copies the APK to:

`dist/android/com.magi.decks/magi-decks-test-v1.0.0-vc1.apk`

Before Gradle runs, the script syncs the generated `/android` project from tracked `app.json` with `npx expo prebuild --platform android --no-install`.

```bash
npm run package:android:apk
```

Uses the same metadata verification and deterministic handoff path, but skips `release:check` for local iteration.

## Verification Contract

- Compare `android/app/build/outputs/apk/release/output-metadata.json` to `app.json`
- Fail handoff if `applicationId`, `versionName`, or `versionCode` do not match
- Print both the raw Gradle APK path and the deterministic handoff path
- Label the APK as debug-keystore signed, internal/test-only, and not Play-ready

## Permission Audit

- Removed `android.permission.INTERNET`: the product is local-only, `expo-updates` is disabled, and APK testing should not imply network dependence.
- Removed `android.permission.READ_EXTERNAL_STORAGE`: APK testing does not import user files or media.
- Removed `android.permission.WRITE_EXTERNAL_STORAGE`: APK testing does not export files or write shared external storage.
- Removed `android.permission.SYSTEM_ALERT_WINDOW`: the product does not use overlays.
- Retained `android.permission.VIBRATE`: Focus Lens reminders and notification channel vibration still need it.
- Retained `android.permission.RECORD_AUDIO`, `android.permission.MODIFY_AUDIO_SETTINGS`, `android.permission.FOREGROUND_SERVICE`, and `android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK`: these still come from `expo-audio`, which the app uses for Sonic Feedback.
- Retained `android.permission.POST_NOTIFICATIONS` and `android.permission.RECEIVE_BOOT_COMPLETED`: these support Android reminder permission flow and notification recovery behavior.
- Retained `android.permission.ACCESS_NETWORK_STATE`, `android.permission.WAKE_LOCK`, `com.google.android.c2dm.permission.RECEIVE`, `com.google.android.finsky.permission.BIND_GET_INSTALL_REFERRER_SERVICE`, and the launcher badge permissions currently merged by `expo-notifications`: they are not part of the local-only user flow and should be treated as deferred manifest cleanup if stricter permission minimization is needed.

## Manual Smoke Test Targets

- Install the deterministic APK on a device or emulator
- Launch the app and verify Deck Catalog, Assessment Deck progress, Review Summary, Focus Lens, and local persistence
- Reveal a Focus Lens reminder, test granted and denied notification permission paths, and confirm reminder tap routing
- Repeat core checks in airplane mode
