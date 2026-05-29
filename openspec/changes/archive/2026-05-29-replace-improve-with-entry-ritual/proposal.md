## Why

The product domain has been simplified around one clear question: "what should I work on next?" The current OpenSpec contract still centers `Improve` and the `Improvement Collection`, so implementation would otherwise drift away from the agreed domain language captured in `CONTEXT.md`.

## What Changes

- Add a new `Entry Ritual` product capability that recommends exactly one `Next Focus` from current flagged cards and lets the user choose `start now` or `later`.
- Add same-day focus behavior for `Daily Focus Lock`, immediate resume, local-day expiry, completion handling, and the unlocked `No-Focus State`.
- Add eligibility rules for recommendation candidates: only currently visible, openable, flagged-for-improvement cards from latest saved progress participate in recommendation.
- Replace `Improve` in top-level navigation with `Entry Ritual`.
- **BREAKING** Remove the `Improve` / `Improvement Collection` v1 product contract from production behavior.
- **BREAKING** Retire the old `Improve`-centered navigation and empty-state requirements so production specs no longer describe a cross-deck flagged-card browser.
- Keep the legacy masonry preview route as a dev-only comparison surface, but detach it from the production product contract.

## Capabilities

### New Capabilities
- `entry-ritual`: Top-level next-focus recommendation flow, confirmation choices, lock behavior, completion behavior, and no-focus behavior.

### Modified Capabilities
- `global-navigation`: Replace the `Improve` destination with `Entry Ritual` as the second permanent top-level destination.
- `improve-gallery`: Retire the production `Improve` destination requirements that no longer exist in v1.
- `improvement-collection`: Retire the production cross-deck flagged-card browser requirements from v1.
- `dev-preview-route`: Keep the legacy Improve preview development-only without treating it as a production destination contract.

## Impact

- Affected specs: `global-navigation`, `improve-gallery`, `improvement-collection`, `dev-preview-route`, plus new `entry-ritual`.
- Affected product code: navigation routes, top-level navigation UI, old Improve screens/data loading, new Entry Ritual flow, focus surface entry path, and saved-progress driven recommendation logic.
- Affected content and behavior: localized navigation labels, unlock behavior, empty-state behavior, and the contract between flagged-card data and top-level recommendation flow.
