## Why

The product is already partially branded as `MAGI Decks` in screenshot tooling and app surfaces, while product docs and technical identifiers still use `Gap Assessment` / `GapAssessment`. This change makes the brand and app identity coherent before release-facing assets and native builds drift further.

## What Changes

- Rename the product brand from `Gap Assessment` to `MAGI Decks` in current product, architecture, design, and handoff documentation.
- Update the Expo app display name to `MAGI Decks` while preserving existing diagnostic product terminology such as Assessment Deck, Review Summary, Deck Catalog, and Entry Ritual.
- Update technical app identifiers as part of the rename:
  - package name: from `gapassessment` to a `magi-decks` package identity.
  - Expo slug: from `GapAssessment` to a `magi-decks` slug.
  - URL scheme: from `gapassessment` to a `magidecks` or `magi-decks` scheme selected during implementation.
  - iOS bundle identifier: from `com.magi.app` to a MAGI Decks-specific bundle ID.
  - Android package/application ID: from `com.magi.app` to a MAGI Decks-specific package ID.
- Update local documentation, workflow references, release notes, screenshot capture docs, and tests that assert old identity strings.
- Keep the implementation folder name `GapAssessment/` unless a separate follow-up explicitly approves filesystem/project-root churn.
- Do not change deck behavior, local storage semantics, navigation routes, product scope, or generated deck content.

## Capabilities

### New Capabilities

- `product-identity`: Brand, display name, package name, Expo slug, app scheme, native bundle/package IDs, and documentation consistency for the MAGI Decks rename.

### Modified Capabilities

- None.

## Impact

- Affected app configuration:
  - `GapAssessment/app.json`
  - `GapAssessment/package.json`
  - `GapAssessment/package-lock.json`
  - native project config under `GapAssessment/android/` if generated identifiers are checked in
- Affected docs:
  - `CONTEXT.md`
  - `PRODUCT.md`
  - `ARCHITECTURE.md`
  - `DESIGN.md`
  - `DESIGN.json`
  - `docs/**` handoff files that name the product
  - `workflows/**` files that describe the app by its old product name
  - root screenshot-editor docs that reference app identity
- Affected tests and scripts:
  - tests or scripts that assert `Gap Assessment`, `GapAssessment`, `gapassessment`, `com.magi.app`, Expo slug, or URL scheme values
  - release/build documentation for web, Android, and iOS
- Possible external impact:
  - Changing bundle IDs/package IDs creates a new install identity for native builds and may affect store listings, deep links, installed app upgrades, and any existing release-track continuity.
  - Changing the scheme affects inbound app links and preview/deep-link workflows.
  - No new runtime dependency is expected.
