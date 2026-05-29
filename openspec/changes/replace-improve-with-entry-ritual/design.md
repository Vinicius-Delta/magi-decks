## Context

The current production contract is split across `global-navigation`, `improve-gallery`, and `improvement-collection`, all of which describe `Improve` as the second permanent top-level destination. The agreed product domain in `CONTEXT.md` now replaces that shape with a simpler `Entry Ritual` flow that answers one question: what should I work on next?

This change is cross-cutting because it touches top-level navigation, saved-progress derived recommendation logic, focus-session behavior that persists within a local day, and cleanup of older production contracts that would otherwise remain contradictory. The repo also keeps a dev-only legacy masonry preview route, so the design needs to retire old production behavior without blocking developer comparison tooling.

## Goals / Non-Goals

**Goals:**
- Replace the production `Improve` destination contract with `Entry Ritual`.
- Define a deterministic recommendation flow from latest saved progress using current visible/openable cards only.
- Define explicit same-day focus behavior for lock, resume, expiry, completion, and invalidation.
- Keep the legacy masonry preview route available only as a development comparison surface.
- Remove stale production OpenSpec requirements for the old cross-deck flagged-card browser.

**Non-Goals:**
- Reintroducing a cross-deck `Improvement Collection` in v1.
- Adding explanation text for why a card was chosen.
- Introducing Diagnostic Pattern categories, ranking models, or weighted scoring.
- Designing the exact visual treatment, copywriting, or localization strings for the ritual surface.
- Defining backend sync, multi-user state, or server-side recommendation services.

## Decisions

### Use one new `entry-ritual` capability and retire `Improve` production capabilities
The change adds a new top-level capability instead of mutating `improve-gallery` into something conceptually different. `Entry Ritual` has a different purpose, different empty states, and different interaction semantics, so a separate capability keeps the product contract readable.

Alternatives considered:
- Reuse `improve-gallery` for the ritual flow. Rejected because it would blur a recommendation system with a cross-deck browser.
- Keep both `Improve` and `Entry Ritual`. Rejected because the domain already chose one cross-deck v1 surface.

### Define candidate eligibility from live reachable cards only
Recommendation candidates come only from latest saved progress of currently visible decks and must still be openable cards. This keeps top-level guidance aligned with the current catalog and avoids stale saved progress blocking the flow.

Alternatives considered:
- Include hidden or removed deck content. Rejected because the ritual would recommend work from outside the user’s current reachable scope.
- Include non-openable cards and handle failure later. Rejected because it would make recommendation feel arbitrary and fragile.

### Keep recommendation selection deterministic and low-complexity
The ritual chooses exactly one `Next Focus`: the first eligible flagged card in current `Deck Catalog` order, unless it matches the remembered last started focus and another candidate exists. The remembered last-started value updates only on `start now` and resets at the next local day boundary.

Alternatives considered:
- Randomize or reshuffle recommendations. Rejected because it weakens trust and makes behavior harder to test.
- Add severity scoring or pattern interpretation. Rejected because the domain explicitly removed those concepts from v1.

### Treat `start now` as the only commitment boundary
Only `start now` creates a `Daily Focus Lock`. `later`, dismissal, and other exits do not create sticky state. This keeps the user model simple: explicit action creates commitment; everything else recomputes next time.

Alternatives considered:
- Persist shown recommendations after confirmation is abandoned. Rejected because it creates a hidden third state.
- Treat `later` as a saved reminder. Rejected because the domain explicitly chose recomputation from fresh evidence.

### Preserve an active same-day lock unless the focused card itself becomes impossible to open
An accepted focus remains stable through the same day, including when source deck visibility changes. The lock ends only when the card is completed, becomes impossible to open, or the local day boundary passes.

Alternatives considered:
- Break the lock when the source deck stops being visible. Rejected because it makes accepted focus unstable.
- Silently swap to a different card when the locked card becomes unavailable. Rejected because it changes user commitment without consent.

### Reuse one unlocked no-focus outcome for all “nothing eligible now” cases
After first unlock, the ritual uses one `No-Focus State` whenever there is no eligible flagged card and no active lock, including the case where flagged saved progress exists but every candidate is unavailable.

Alternatives considered:
- Re-lock the ritual after unlock. Rejected because the gate is intentionally one-time.
- Add separate no-flagged and no-openable empty states. Rejected because the user-facing outcome is the same: nothing actionable right now.

## Risks / Trade-offs

- [Removing old production capabilities may leave implementation assumptions behind] → Mitigation: explicitly retire `improve-gallery` and `improvement-collection` requirements and keep dev preview behavior in its own capability.
- [Local-day logic can drift between platforms or time zones] → Mitigation: specify reset and expiry against the user’s local day boundary, and keep all same-day rules tied to that boundary.
- [Exact nav/copy strings are not fully specified here] → Mitigation: keep the behavioral contract at the capability level and finalize localized copy during implementation.
- [Focus invalidation paths can become inconsistent] → Mitigation: define only two invalidation outcomes: completion celebration when no longer flagged, or return to unlocked ritual start when no longer openable.

## Migration Plan

1. Add the new `entry-ritual` capability spec and modify `global-navigation` to reference it as the second permanent top-level destination.
2. Retire production `Improve` requirements in `improve-gallery` and `improvement-collection`.
3. Narrow `dev-preview-route` so the legacy masonry route remains dev-only and no longer implies a production `Improve` destination.
4. Implement production navigation and ritual flow behind the new spec set.
5. Keep the legacy preview route available for development comparison until the old UI code is no longer useful.

Rollback strategy: restore the retired `Improve` production behavior and revert the new navigation contract if implementation proves unstable before release.

## Open Questions

- What exact localized label strings should production navigation use for the `Entry Ritual` destination?
- Should the ritual destination render its locked/no-focus/completion surfaces within the same route component, or as nested screens inside the same top-level capability?
