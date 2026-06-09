## 1. Release Inputs

- [ ] 1.1 Confirm `prepare-android-apk-testing` is complete or record any APK testing findings that affect Play release readiness.
- [ ] 1.2 Confirm approved Play release values for app name, package, version name, and `versionCode`.
- [ ] 1.3 Inspect current Android config, generated manifest inputs, and release scripts to identify every file that affects `.aab` output.
- [ ] 1.4 Confirm whether the implementation will stay local Gradle-only or add optional EAS Build/Submit configuration.

## 2. Production Signing

- [ ] 2.1 Create or document the Play upload signing credential path without committing keystores or passwords.
- [ ] 2.2 Configure release signing so Play publishing builds do not use the debug keystore.
- [ ] 2.3 Add local/CI signing variable documentation and `.gitignore` coverage for signing secrets.
- [ ] 2.4 Add a release checklist guard that blocks Play handoff when release signing still points to debug credentials.

## 3. AAB Build Path

- [ ] 3.1 Add or update the release command that produces a signed production `.aab`.
- [ ] 3.2 Document the exact `.aab` output path and distinguish it from APK testing output.
- [ ] 3.3 Ensure release docs and scripts never describe a debug-signed APK as publishable.
- [ ] 3.4 Run the `.aab` build path once, or document the exact credential/setup blocker if local build cannot complete.

## 4. Artifact Verification

- [ ] 4.1 Verify the fresh `.aab` package/application ID is `com.magi.decks`.
- [ ] 4.2 Verify the fresh `.aab` app name is `MAGI Decks`.
- [ ] 4.3 Verify the fresh `.aab` version name and `versionCode` match approved release values.
- [ ] 4.4 Verify the fresh `.aab` target SDK is Android 15 / API 35 or newer.
- [ ] 4.5 Verify the fresh `.aab` is signed with production upload credentials and record the verification command/result.

## 5. Play Compliance

- [ ] 5.1 Create or update the privacy policy handoff for local-only/offline-first behavior.
- [ ] 5.2 Draft Data safety answers that reflect local storage, no backend account, no remote sync, no analytics, no monetization, and no remote user data collection introduced by this change.
- [ ] 5.3 Review installed third-party SDKs for required Play Data safety disclosures.
- [ ] 5.4 Review generated Android permissions and mark each permission as required, removable, or explicitly approved.
- [ ] 5.5 Verify Focus Lens local notification permission behavior, including denied and unsupported states.
- [ ] 5.6 Document Focus Lens reminder disclosure text for Play review.

## 6. Store Listing And Assets

- [ ] 6.1 Review Play listing copy for product terms: Assessment Deck, Review Summary, Focus Lens, and local-only progress.
- [ ] 6.2 Remove or avoid claims about coaching, AI writing, accounts, cloud sync, analytics, monetization, or job tracking.
- [ ] 6.3 Verify final Android phone screenshots are native Android captures for supported locales, or mark final native capture as manual handoff work.
- [ ] 6.4 Confirm app icon, required imagery, screenshot count, screenshot dimensions, locale coverage, and final asset paths.

## 7. Final Release Gate

- [ ] 7.1 Run `npm run release:check` from `GapAssessment/` and record the result.
- [ ] 7.2 Run the Play `.aab` build and artifact verification checks after release checks pass.
- [ ] 7.3 Complete the Play Console pre-review checklist for signing, package/version, target SDK, permissions, policy materials, and store assets.
- [ ] 7.4 Record remaining manual Play Console steps, including first upload, Play App Signing confirmation, Data safety submission, privacy policy URL entry, and store listing submission.
