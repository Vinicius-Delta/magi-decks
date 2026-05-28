## Why

The current Improve direction is optimized around a masonry browse surface, but the product decision has shifted again toward a presentation users already understand: the Review screen. Improve should become a cross-deck Review-style surface that collects every flagged Card whose latest saved response is `preciso-melhorar`, while developers still retain access to the legacy masonry implementation for comparison and QA.

## What Changes

- Keep the existing `Melhorar` / `Improve` destination label and top-level navigation placement.
- Replace the user-facing Improve masonry screen with a Review-style stacked list of flagged Cards whose latest saved response is `preciso-melhorar`.
- Reuse the Review interaction model for Improve so flagged Cards expand inline to show full content instead of opening a bottom sheet.
- Adapt the cross-deck Improve list to show the Source Deck Title for each flagged Card while preserving Deck Catalog order plus original Card order within each deck.
- Preserve the current collection rules: use only the latest local saved progress from visible First-Class Decks, match by Card ID, and preserve Deck Catalog order plus original Card order within each deck.
- Gate entry to Improve until at least one saved answer exists in a visible First-Class Deck. When blocked, keep the user on the current screen and show a toast that explains how to unlock Improve.
- Replace the separate unstarted Improve screen with access gating, and keep only one empty Improve state for unlocked Improve with zero flagged Cards.
- Keep the legacy masonry tile implementation available only for development comparison through a web-only URL suffix at `/dev/masonry-tile`.

## Capabilities

### New Capabilities
- `improve-gallery`: User-facing Improve behavior, including access gating, Review-style flagged-card presentation, and a clear empty state.
- `dev-preview-route`: Development-only access to the legacy masonry tile Improve implementation through a web-only URL suffix.

### Modified Capabilities
- None.

## Impact

- Affected code: top-level navigation handling, Improve screen implementation, Review-style shared UI or composition points, translations, local progress access checks, toast or notification plumbing, and web route/bootstrap handling for the dev preview.
- Affected behavior: Improve remains visible in navigation, but access is now gated until at least one saved answer exists.
- Affected UX: masonry is no longer the production Improve experience; Improve becomes a cross-deck Review-style reading surface with inline expansion.
- Development-only impact: the legacy masonry tile screen remains reachable on web dev builds at `/dev/masonry-tile` for QA and visual comparison.
