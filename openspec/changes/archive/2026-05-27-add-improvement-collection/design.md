## Context

Gap Assessment currently has a stack-based flow with Home as the Deck Catalog, Card as the active Assessment Deck screen, and Review as the per-deck Review Summary. Local progress is already stored per Assessment Deck with answers keyed by Card ID, and localized deck content is already returned in Deck Catalog order.

The Improvement Collection introduces a second top-level destination. It should reuse the existing local-only progress model and Card identity model rather than adding account sync, historical result browsing, or a task-management state.

## Goals / Non-Goals

**Goals:**

- Add a localized Global Navigation surface for top-level screens.
- Keep the Deck Catalog accessible as `Diagnóstico` in `pt-BR` and `Diagnostic` in `en`.
- Keep the Improvement Collection accessible as `Melhorar` in `pt-BR` and `Improve` in `en`.
- Build a read-only Improvement Collection from latest local saved progress across visible First-Class Decks.
- Show full Card content with Source Deck Title in a deck-ordered, non-looping carousel.
- Preserve current Assessment Deck, Card response, Review Summary, local storage, and localization behavior.

**Non-Goals:**

- Do not let users mark Cards as improved from the Improvement Collection.
- Do not link Improvement Collection Cards back into their source Assessment Deck in the first version.
- Do not include archived results, hidden decks, removed decks, non-first-class decks, server sync, account sync, multi-profile aggregation, severity sorting, badges, carousel buttons, infinite looping, or auto-rotation.
- Do not make Review Summary a top-level screen.

## Decisions

- Treat Home as the existing Deck Catalog destination and add Global Navigation only around top-level screens. This avoids changing the active Assessment Deck and Review Summary flow while still giving users persistent access to `Diagnóstico`/`Diagnostic` and `Melhorar`/`Improve`.
- Use the localized Deck Catalog list as the v1 First-Class Deck source. In the current app, decks returned for the active locale are visible and directly launchable, so this keeps deck eligibility aligned with what users can actually open.
- Derive the Improvement Collection from current DeckState records through existing local storage APIs. The current storage shape already keys answers by Card ID, so no migration is expected for stable Card matching.
- Exclude archived results and read only latest saved progress. A retaken Assessment Deck resets current progress after archiving, so archived flagged Cards should not reappear in the Improvement Collection.
- Build collection items by iterating visible decks in Deck Catalog order, then each deck's Cards in original order. This naturally enforces the Deck-Ordered Collection rule without sorting by timestamps, severity, or flagged time.
- Render full Card content as Source Deck Title, `affirmacao`, `dica`, and `passos`. This matches the handoff decision that the collection is useful review material, not just a Diagnostic Prompt feed.
- Keep the first carousel read-only and navigable only by swipe or drag gestures plus keyboard arrows. Position persistence is optional and should only be added if it fits the chosen screen state without extra storage.

## Risks / Trade-offs

- Global Navigation could blur product flow boundaries -> Render it only on Deck Catalog and Improvement Collection, never inside Card or Review.
- The collection could feel like a task list -> Keep it read-only, avoid status mutation controls, and omit source-deck jump actions in v1.
- Carousel presentation could compete with comprehension -> Prioritize readable full Card content and treat the 3D effect as restrained presentation.
- Empty states could be confused -> Distinguish no saved DeckState records from saved progress with zero flagged Cards.
- Locale changes could affect deck titles while saved answers remain stable -> Match answers by Card ID and Deck ID, and render content from the active locale's visible First-Class Decks.
- Future hidden or removed decks need explicit metadata -> For v1, visible First-Class Decks are the localized Deck Catalog decks; later hidden deck support should filter before collection assembly.
