## Context

The repository currently has split identity. Root screenshot tooling already uses `MAGI Decks`, the Expo app display name is `MAGI: Decks de diagnóstico`, and core product/design docs still describe the product as `Gap Assessment`. Technical identifiers also remain mixed: `GapAssessment` for the folder and Expo slug, `gapassessment` for package/scheme-level names, and `com.magi.app` for native bundle/package IDs.

This rename touches documentation, app configuration, native identity, tests, and release notes. It does not change the diagnostic model, deck content behavior, local storage data model, navigation route names, or user progress semantics.

## Goals / Non-Goals

**Goals:**

- Make `MAGI Decks` the canonical product brand in current docs and user-facing app/store identity.
- Rename package/app identifiers to deterministic MAGI Decks values:
  - npm package name: `magi-decks`
  - Expo slug: `magi-decks`
  - URL scheme: `magidecks`
  - iOS bundle identifier: `com.magi.decks`
  - Android package/application ID: `com.magi.decks`
- Keep canonical product terms unchanged: Assessment Deck, Card ID, Review Summary, Deck Catalog, and Entry Ritual.
- Make implementation verifiable through exact string searches and config assertions where practical.

**Non-Goals:**

- Rename the `GapAssessment/` filesystem directory or Vercel project root.
- Rename internal navigation routes, storage keys, deck IDs, or generated deck modules.
- Change copy that refers to generic diagnostic behavior unless it uses the old product name.
- Change app functionality, onboarding flow, deck content, or local persistence.

## Decisions

### Decision: Treat this as brand/app identity rename, not folder migration

Keep `GapAssessment/` as the app implementation directory. The folder name appears in architecture docs, workflow docs, TypeScript config, scripts, and release setup. Renaming it creates broad filesystem churn without changing the shipped product identity.

Alternative considered: rename the folder to `MagiDecks/`. Rejected for this change because it increases script, Vercel, and documentation churn and is not needed for release-facing consistency.

### Decision: Use `MAGI Decks` as display brand everywhere user-facing

Use `MAGI Decks` for the product name, store/screenshot docs, app display name, product docs, design docs, and handoff docs. Use `MAGI` only where the UI intentionally separates title and subtitle, such as splash composition, if the existing visual design requires it.

Alternative considered: keep `MAGI: Decks de diagnóstico` as the app name. Rejected because the requested project rename is `MAGI Decks` and root screenshot tooling already uses that name.

### Decision: Use stable lowercase technical identifiers

Use `magi-decks` for package/slug, `magidecks` for URL scheme, and `com.magi.decks` for iOS/Android native IDs. These values are readable, deterministic, and avoid carrying the old `gapassessment` name into build artifacts.

Alternative considered: keep `com.magi.app` to preserve native install continuity. Rejected for this proposal because the user explicitly asked to include bundle IDs in rename scope. Implementation must still call out store/upgrade impact before release.

## Risks / Trade-offs

- Native bundle/package ID rename creates a new install identity and can break upgrade continuity from any previously distributed build. Mitigation: verify whether any production store listing or tester build already depends on `com.magi.app` before shipping.
- URL scheme rename breaks any existing `gapassessment://` links. Mitigation: update preview/deep-link docs and tests; optionally keep old scheme only if release compatibility requires it.
- Broad search-and-replace may damage canonical terms or generated outputs. Mitigation: use targeted replacements, avoid generated deck files unless produced by a script, and verify with exact searches for old identity strings.
- Package-lock updates can be noisy. Mitigation: change only package identity metadata and run the minimal package manager command if needed to keep lock metadata consistent.

## Migration Plan

1. Update app config and package metadata to the selected MAGI Decks identifiers.
2. Update native checked-in Android/iOS config if those files contain old package or bundle IDs.
3. Update current docs and workflow references from `Gap Assessment` to `MAGI Decks` where they describe product identity.
4. Keep implementation path references as `GapAssessment/`.
5. Run exact searches for old identity strings and classify remaining hits as intentional path references, historical OpenSpec artifacts, generated build output, or unresolved rename misses.
6. Run focused verification for typecheck and identity-related tests where practical.

## Open Questions

- Has `com.magi.app` shipped to any external testers or store track? If yes, changing to `com.magi.decks` should be treated as a release-management decision, not just a code change.
- Should the old `gapassessment` URL scheme be retained as a secondary compatibility scheme for existing preview links, or fully removed?
