## Context

`HomeScreen` currently applies deck tilt through three independent layers:

1. Static `HOME_CARD_VARIANTS.shell.transform.rotate` values per hero index.
2. Hero enter animations in `card1Style`, `card2Style`, and `card3Style` that interpolate rotation toward `0°`.
3. Portfolio-only decorative gradient motion (`card2Motion`) that oscillates independently.

Progress is already available in `deckProgress` from `deckStates`, but it only counts answered cards and does not distinguish `ja-fiz` from `preciso-melhorar`. The Focus Lens progress rail already uses confirmed `ja-fiz/total`; Home deck tilt should use the complementary pending-work signal.

## Goals / Non-Goals

**Goals:**

- Compute one resting tilt angle per deck from saved answers and catalog index.
- Use `1.8°` as the maximum resting tilt magnitude.
- Count unanswered cards and `preciso-melhorar` responses equally.
- Reach `0°` resting tilt when every card in a deck is `ja-fiz`.
- Alternate sign by catalog index: even index negative, odd index positive.
- Apply the rule to hero and overflow deck cards.
- Animate resting-tilt changes on Home focus reload with spring in normal motion and snap with reduced motion.
- Keep drag/swipe rotation and portfolio gradient breathing unchanged.

**Non-Goals:**

- No storage, navigation, answer semantics, Review Summary, Focus Lens, or deck content changes.
- No new decorative motion systems beyond adapting existing Home card transforms.
- No change to completion sparkle, counter pill, or swipe-to-open behavior.

## Decisions

### Centralize resting-tilt math in `homeScreenMotion.ts`

Add a pure helper such as `getHomeDeckRestTiltDeg({ pendingCount, totalCount, catalogIndex, maxTiltDeg })` that returns the signed resting angle. Keep the formula testable and worklet-safe if needed later.

Alternative considered: inline math inside `HomeScreen`. Rejected because the same rule must cover hero cards, overflow cards, and unit tests.

### Define pending work as unanswered plus flagged cards

For each deck:

- `pendingCount = unansweredCount + precisoMelhorarCount`
- `restTiltRatio = totalCount > 0 ? pendingCount / totalCount : 0`
- `magnitude = maxTiltDeg * restTiltRatio`
- `signedTilt = catalogIndex % 2 === 0 ? -magnitude : +magnitude`

Alternative considered: tilt only from unanswered cards. Rejected because flagged cards still represent unresolved diagnostic work and should keep some lean.

Alternative considered: weight unanswered heavier than flagged. Rejected per product decision to count both equally.

### Use `1.8°` as `HOME_DECK_REST_TILT_MAX_DEG`

This sits in the agreed moderate range (`1.5°`–`2°`) and is close to the current hero enter-animation magnitudes.

### Replace static shell rotation with dynamic resting tilt

Remove fixed `rotate` values from `HOME_CARD_VARIANTS.shell` and drive resting rotation from Reanimated styles based on computed tilt. Hero enter animations should settle to the current resting tilt for that deck, not always `0°`.

Alternative considered: keep static shell tilt and add progress tilt on top. Rejected because it preserves the current portfolio sign conflict and makes full confirmation harder to reach visually.

### Animate resting-tilt updates through shared values

When `deckStates` changes after Home refocus, update per-deck resting-tilt shared values:

- normal motion: `withSpring(target, { stiffness: ~200, damping: ~22 })`
- reduced motion: assign target directly

Drag rotation from `getHomeCardDragRotation` remains additive during interaction.

Alternative considered: React state only. Rejected because existing hero motion already uses shared values and animated styles.

### Keep overflow cards on the same transform path

Overflow deck summaries currently use `deckListTransitionStyle` without per-card resting tilt. Wrap overflow cards in an animated container or extend `DeckSummaryCard` usage so each overflow item receives the same resting-tilt computation using its absolute catalog index.

Alternative considered: leave overflow flat. Rejected per product decision.

### Preserve portfolio gradient breathing

`card2Motion` continues to oscillate the portfolio gradient layer. Resting tilt applies to the card shell/wrapper only and does not remove or rescale the existing breathing animation.

## Risks / Trade-offs

- [Users may not decode tilt as progress without motion feedback] → Animate tilt changes when returning from Card after `ja-fiz` commits.
- [Multiple rotation transforms can compound incorrectly] → Use one resting-tilt source per card wrapper; keep drag rotation separate and reset drag values on focus as today.
- [Overflow cards lack existing per-card shared values] → Introduce a small indexed map or lightweight hook pattern instead of duplicating three hard-coded hero values.
- [Completed but flagged decks still lean] → Intended behavior; sparkle/completed styling still signals completion while tilt signals remaining follow-up work.

## Migration Plan

No data migration. Change is UI-only and takes effect on next Home render after saved progress reload. Rollback is reverting Home motion files and the deck-assessment spec delta.

## Open Questions

- None. Product decisions for weighting, amplitude, overflow coverage, reduced-motion snap, and flagged completed decks are confirmed.
