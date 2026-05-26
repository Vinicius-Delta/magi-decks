## Why

Users can currently review flagged Cards only inside an individual completed Assessment Deck. The Improvement Collection gives them one read-only top-level place to revisit all currently flagged answered Cards across visible First-Class Decks, including incomplete decks, while preserving the product's local-only diagnostic model.

## What Changes

- Add a localized Global Navigation surface on top-level screens with two destinations: Deck Catalog and Improve.
- Label the Deck Catalog destination as `Diagnóstico` in `pt-BR` and `Diagnostic` in `en`.
- Label the Improve destination as `Melhorar` in `pt-BR` and `Improve` in `en`, always visible and without a flagged-card badge.
- Add a read-only Improvement Collection screen reached from the Improve destination.
- Populate the Improvement Collection from the latest local saved progress for currently visible First-Class Decks.
- Include only answered Cards whose latest saved response is `preciso-melhorar`.
- Present Cards in Deck Catalog order, preserving original Card order within each source Assessment Deck.
- Render each collected Card with its Source Deck Title plus full Card content: `affirmacao`, `dica`, and `passos`.
- Show distinct blank states for no diagnostic history and for saved progress with no flagged Cards.
- Present flagged Cards in a non-looping 3D carousel controlled by swipe or drag gestures and keyboard arrows, with no visible next/previous buttons and no auto-rotation.

## Capabilities

### New Capabilities

- `global-navigation`: Top-level navigation between the localized Deck Catalog destination and the localized Improve destination.
- `improvement-collection`: Read-only cross-deck collection of answered Cards flagged for improvement from latest local saved progress.

### Modified Capabilities

- None.

## Impact

- Affected code: navigation route/types, top-level screen shell, HomeScreen/Deck Catalog entry point, new Improvement Collection screen, translations, tests.
- Affected storage usage: read existing local DeckState records through current deck storage APIs; no server sync, account model, or archived result aggregation.
- Affected content/data: use currently visible decks returned by the localized Deck Catalog as the v1 First-Class Deck set.
- Dependencies: no new dependency is required unless the carousel implementation cannot be delivered with existing React Native gesture/animation primitives.
