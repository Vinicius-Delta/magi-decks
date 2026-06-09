## 1. Baseline Android Build State

- [x] 1.1 Inspect `GapAssessment/app.json`, `android/app/build.gradle`, and release `output-metadata.json` to confirm current package, version name, version code, signing config, and raw APK output name.
- [x] 1.2 Record the APK testing scope in implementation notes: internal/test-only APK first, `.aab` and Google Play readiness out of scope.

## 2. APK Build Workflow

- [x] 2.1 Update the Android release script so it reads `android/app/build/outputs/apk/release/output-metadata.json` to locate the actual APK file instead of assuming `app-release.apk`.
- [x] 2.2 Add metadata validation that fails handoff when `applicationId`, `versionName`, or `versionCode` differ from `GapAssessment/app.json`.
- [x] 2.3 Copy the verified APK to a deterministic handoff path under `GapAssessment/`, using version/package metadata in the output path or filename.
- [x] 2.4 Print both the raw Gradle APK path and deterministic handoff path after a successful build.
- [x] 2.5 Ensure the script labels debug-keystore signing as internal/test-only and not Play-ready.

## 3. Native Android Configuration

- [x] 3.1 Add explicit native config for `expo-notifications` in `GapAssessment/app.json`.
- [x] 3.2 Verify Android package metadata remains `com.magi.decks`, Expo version remains aligned with `versionName`, and Android `versionCode` remains aligned with Gradle output.
- [x] 3.3 Audit Android permissions in the generated manifest and remove unnecessary permissions or document retained permissions with rationale.

## 4. Verification

- [x] 4.1 Run `npm run release:check` from `GapAssessment/`.
- [x] 4.2 Run the APK build workflow and confirm it creates a fresh installable APK at the deterministic handoff path.
- [x] 4.3 Confirm the APK metadata reports package `com.magi.decks`, expected version name, and expected version code.
- [ ] 4.4 Install the APK on an Android device or emulator and verify launch, Deck Catalog, Assessment Deck progress, Review Summary, Focus Lens, and local persistence.
- [ ] 4.5 Smoke-test Focus Lens reminders: permission request, granted scheduling path, Android channel creation, denied permission behavior, and notification response routing.
- [ ] 4.6 Test core app behavior in airplane mode to confirm the APK preserves local-only offline behavior.

## 5. Handoff

- [x] 5.1 Provide the deterministic APK path, package/version metadata, signing status, and permission audit notes.
- [x] 5.2 State clearly that `.aab`, production signing, Play Console metadata, privacy policy, Data safety, EAS submit, and Google Play readiness remain for a separate proposal.
