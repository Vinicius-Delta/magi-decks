## 1. Identity Configuration

- [x] 1.1 Update `GapAssessment/package.json` package name to `magi-decks`.
- [x] 1.2 Update `GapAssessment/package-lock.json` package metadata to match `magi-decks`.
- [x] 1.3 Update `GapAssessment/app.json` display name to `MAGI Decks`, slug to `magi-decks`, scheme to `magidecks`, iOS bundle identifier to `com.magi.decks`, and Android package to `com.magi.decks`.
- [x] 1.4 Inspect checked-in native Android/iOS project files for active `gapassessment` or `com.magi.app` identifiers and update only active app identity values.

## 2. Product and Design Documentation

- [x] 2.1 Update current product context docs so `MAGI Decks` is the canonical product brand while preserving Assessment Deck, Card ID, Review Summary, Deck Catalog, and Entry Ritual terms.
- [x] 2.2 Update architecture and workflow docs so product-name references use `MAGI Decks` while implementation-path references remain `GapAssessment/`.
- [x] 2.3 Update design docs and design-system handoff docs that identify the product as `Gap Assessment`.
- [x] 2.4 Update release, screenshot, and web-beta docs that mention old app identity, slug, scheme, package name, bundle ID, or Android package ID.

## 3. Tests and Code References

- [x] 3.1 Update tests that assert design docs, package metadata, app config, or identity strings.
- [x] 3.2 Update scripts or capture tooling references that rely on old slug, scheme, package name, or native identifiers.
- [x] 3.3 Keep route names, storage keys, deck IDs, Card IDs, and generated deck modules unchanged unless a failing test proves an identity-only update is required.

## 4. Verification

- [x] 4.1 Run exact searches for `Gap Assessment`, `GapAssessment`, `gapassessment`, `com.magi.app`, and `MAGI: Decks de diagnóstico`; update or classify every remaining hit.
- [x] 4.2 Run `npm run typecheck` in `GapAssessment`.
- [x] 4.3 Run focused tests affected by doc/config identity changes.
- [x] 4.4 If native identifiers changed in checked-in Android/iOS files, run the lightest available native/config validation command and document any unrun verification.
- [x] 4.5 Confirm no new runtime dependency, backend API, Redux, Zustand, navigation behavior change, storage behavior change, or generated deck hand-edit was introduced.
