## 1. Navigation And Access

- [x] 1.1 Add an Improve access gate that checks whether any visible First-Class Deck has at least one saved answer before opening Improve.
- [x] 1.2 Keep the current screen active when Improve is blocked and show a localized toast with a direct unlock instruction.
- [x] 1.3 Keep `Melhorar` / `Improve` visible in top-level navigation while wiring the new blocked-entry behavior.
- [x] 1.4 Add a web-dev-only `/dev/improve-carousel` route that opens the legacy carousel preview and stays hidden from product navigation.

## 2. Improve Gallery UI

- [x] 2.1 Replace the production Improve carousel with a continuous masonry overview that preserves the existing deck-ordered collection data.
- [x] 2.2 Render each masonry tile with only `affirmacao` in collapsed form plus a top highlight derived from the source deck theme.
- [x] 2.3 Replace the previous unstarted and clear split with one unlocked clear empty state for Improve.
- [x] 2.4 Open a read-only bottom sheet from each masonry tile and render Source Deck Title, `affirmacao`, `dica`, and `passos` without in-sheet next or previous navigation.

## 3. Verification

- [x] 3.1 Add or update tests for blocked Improve entry, active-route preservation, and localized unlock toast behavior.
- [x] 3.2 Add or update tests that Improve still includes only latest saved `preciso-melhorar` answers matched by Card ID and ordered by deck then original card order.
- [x] 3.3 Add or update tests for masonry tile content, absence of deck section headers on collapsed tiles, and bottom-sheet detail rendering.
- [x] 3.4 Add or update tests that the clear empty state appears only after unlock with zero flagged Cards.
- [x] 3.5 Verify the legacy carousel preview is reachable only through `/dev/improve-carousel` on web dev builds and is unavailable from production navigation and non-web builds.
