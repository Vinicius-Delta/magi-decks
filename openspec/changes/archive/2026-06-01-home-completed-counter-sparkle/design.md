## Context

`HomeScreen` computes completion state per deck and renders the `answered/total` counter pill in two places: the three hero deck cards and the overflow deck cards. Completed cards already switch to the muted finished-state surface, but the counter pill itself does not add any explicit completed-state ornament beyond color.

The implementation should stay local to `HomeScreen` because the affected markup and animation state already live there, and no other screen currently renders this exact counter pattern. The app already uses `react-native-reanimated` for ambient card motion, respects `useReducedMotionPreference`, and includes `react-native-svg` as an available dependency.

## Goals / Non-Goals

**Goals:**
- Add a subtle decorative sparkle to completed HomeScreen counter pills.
- Render the sparkle consistently on both hero cards and overflow cards.
- Keep reduced-motion behavior accessible by rendering a static sparkle when reduced motion is enabled.
- Preserve the existing counter text, card actions, swipe behavior, and completion logic.

**Non-Goals:**
- Do not add new sounds, haptics, copy, or navigation changes.
- Do not change incomplete deck counters.
- Do not introduce a reusable global badge or completion component for other screens.
- Do not change Review, Card, Entry Ritual, or top-bar behavior.

## Decisions

### 1. Keep the sparkle implementation inside `HomeScreen`
Implement a small internal helper or inline view structure inside `HomeScreen.tsx` rather than extracting a shared component.

This keeps the change surgical because both counter variants already live in the same screen, and there is no demonstrated reuse outside this screen.

Alternatives considered:
- Create a shared completed-counter component: rejected because it would add abstraction for a single-screen treatment.
- Add the sparkle as a background effect on the entire card: rejected because the request is specifically tied to the `12/12` counter area.

### 2. Use one shared ambient animation driver for completed counters
Use a single Reanimated shared value on `HomeScreen` to drive a restrained looping twinkle for all completed counter sparkles when reduced motion is off.

This aligns with the existing screen-level motion model, avoids per-card timer logic, and keeps hero and overflow completed counters visually consistent.

Alternatives considered:
- Start one animation loop per rendered counter: rejected because it adds unnecessary moving parts for a synchronized decorative effect.
- Trigger a one-shot sparkle on mount only: rejected because the requested behavior is better matched by a persistent ambient completed-state cue.

### 3. Render the sparkle as inline SVG beside the counter text
Draw the sparkle with `react-native-svg` and place it inside the existing pill row immediately to the right of the `answered/total` text.

This avoids introducing new icon dependencies, keeps the shape lightweight, and gives precise control over scale and opacity animation.

Alternatives considered:
- Use a text glyph such as `✦`: rejected because typography and cross-platform rendering would be less controllable.
- Use a bitmap asset: rejected because the shape is simple and does not justify asset management.

### 4. Treat reduced motion as static visibility, not disappearance
When reduced motion is enabled, render the sparkle in a stable visible state with no looping animation.

This preserves the completed-state affordance while honoring the app's reduced-motion preference.

Alternatives considered:
- Hide the sparkle entirely under reduced motion: rejected because reduced motion should reduce animation, not remove the visual meaning of the completed state.

## Risks / Trade-offs

- Decorative motion could compete with the existing card ambience -> Keep the sparkle small, low-contrast, and limited to the completed counter pill.
- Counter layout could shift on smaller cards -> Convert the pill content to a horizontal row with fixed gap and keep the sparkle footprint compact.
- Test fragility could increase if the sparkle is animation-only -> Add explicit test identifiers for completed counter sparkles so tests assert presence independent of animation frames.
- Future HomeScreen refactors from the active top-bar-shell work could touch the same file -> Keep the change isolated to counter helpers, styles, and completed-card render branches.

## Migration Plan

1. Add a completed-counter sparkle helper and shared animation progress inside `HomeScreen.tsx`.
2. Update hero and overflow counter-pill markup to include the sparkle only when `completed` is true.
3. Add supporting styles and reduced-motion branching without changing deck completion logic.
4. Update HomeScreen tests for completed hero cards, completed overflow cards, and reduced-motion rendering.

Rollback: remove the sparkle helper, revert the counter-pill layout to text-only, and drop the new test assertions.

## Open Questions

None.
