## 1. Navigation And Access

- [x] 1.1 Add an Improve access gate that checks whether any visible First-Class Deck has at least one saved answer before opening Improve.
- [x] 1.2 Keep the current screen active when Improve is blocked and show a localized toast with a direct unlock instruction.
- [x] 1.3 Keep `Melhorar` / `Improve` visible in top-level navigation while wiring the new blocked-entry behavior.
- [x] 1.4 Rename the web-dev-only preview route to `/dev/masonry-tile` and point it at the legacy masonry Improve implementation while keeping it hidden from product navigation.

## 2. Improve Review UI

- [x] 2.1 Replace the production Improve masonry screen with a Review-style stacked expandable list (exactly like ReviewScreen, including animations) that preserves the existing deck-ordered collection data.
- [x] 2.2 Adapt each Improve item to show its Source Deck Title while reusing the Review-style inline card content for `affirmacao`, `dica`, and `passos`.
- [x] 2.3 Replace the previous unstarted and clear split with one unlocked clear empty state for Improve.
- [x] 2.4 Remove production masonry and bottom-sheet interactions from Improve while keeping the screen read-only and free of Review-only retake or completion controls.

## 3. Verification

- [x] 3.1 Add or update tests for blocked Improve entry, active-route preservation, and localized unlock toast behavior.
- [x] 3.2 Add or update tests that Improve still includes only latest saved `preciso-melhorar` answers matched by Card ID and ordered by deck then original card order.
- [x] 3.3 Add or update tests for Review-style Improve rendering, inline expansion behavior, Source Deck Title visibility, and absence of the production masonry or bottom-sheet UI.
- [x] 3.4 Add or update tests that the clear empty state appears only after unlock with zero flagged Cards.
- [x] 3.5 Verify the legacy masonry preview is reachable only through `/dev/masonry-tile` on web dev builds and is unavailable from production navigation and non-web builds.
