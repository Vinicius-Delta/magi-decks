## Why

The current Improve direction is optimized around a 3D carousel, but the product decision has shifted toward a lighter browse-first surface. Users should be able to scan flagged items quickly by title, then open a focused detail view only when needed, while developers still retain access to the legacy carousel for comparison and QA.

## What Changes

- Keep the existing `Melhorar` / `Improve` destination label and top-level navigation placement.
- Replace the user-facing Improve carousel with a deck-ordered masonry overview of flagged Cards whose latest saved response is `preciso-melhorar`.
- Render each masonry tile as a compact, title-only Card using `affirmacao`, with a top color highlight derived from the source deck theme.
- Open a read-only bottom sheet when a tile is tapped; the sheet shows the Source Deck Title and full Card content: `affirmacao`, `dica`, and `passos`.
- Preserve the current collection rules: use only the latest local saved progress from visible First-Class Decks, match by Card ID, and preserve Deck Catalog order plus original Card order within each deck.
- Gate entry to Improve until at least one saved answer exists in a visible First-Class Deck. When blocked, keep the user on the current screen and show a toast that explains how to unlock Improve.
- Replace the separate unstarted Improve screen with access gating, and keep only one empty gallery state for unlocked Improve with zero flagged Cards.
- Keep the legacy carousel implementation available only for development comparison through a web-only URL suffix at `/dev/improve-carousel`.

## Capabilities

### New Capabilities
- `improve-gallery`: User-facing Improve behavior, including access gating, masonry overview, clear empty state, and bottom-sheet card detail.
- `dev-preview-route`: Development-only access to the legacy Improve carousel through a web-only URL suffix.

### Modified Capabilities
- None.

## Impact

- Affected code: top-level navigation handling, Improve screen implementation, translations, local progress access checks, toast or notification plumbing, and web route/bootstrap handling for the dev preview.
- Affected behavior: Improve remains visible in navigation, but access is now gated until at least one saved answer exists.
- Affected UX: the carousel is no longer the production Improve experience; browse behavior moves to masonry plus bottom-sheet detail.
- Development-only impact: the legacy carousel remains reachable on web dev builds at `/dev/improve-carousel` for QA and visual comparison.
