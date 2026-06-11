## Context

The Demo Web Experience lives in `DemoWeb/` as a separate Next.js app. Its Card phase currently uses local React state, `CardStage`, and CSS keyframes for click-driven answer exits. The production app Card Screen in `GapAssessment/src/screens/CardScreen.tsx` supports richer card interaction: horizontal drag, web grab cursor, a 30% width answer threshold, spring-back when the threshold is not reached, semantic surface tinting during drag, directional labels, response wave feedback, and matching answer advancement.

DemoWeb should keep its separate web-native boundary. It should not import production Expo, Reanimated, Gesture Handler, storage, navigation, or generated deck modules.

## Goals / Non-Goals

**Goals:**

- Add direct pointer drag to DemoWeb Cards in the Demo Deck phase.
- Match production Card Screen behavior closely enough that dragging feels like the full app's web Card Screen.
- Preserve existing button answer behavior by routing drag commits through the same answer flow.
- Keep reduced-motion users able to answer Cards without decorative motion.
- Keep session-only progress and existing DemoWeb result routing unchanged.

**Non-Goals:**

- Do not change production `GapAssessment/` behavior.
- Do not add a drag/motion dependency.
- Do not add persistence, analytics, backend calls, or production deck storage.
- Do not add undo behavior to DemoWeb.
- Do not change Demo Deck content, CTA copy, Review Summary behavior, or Demo Focus Lens Reveal mechanics.

## Decisions

### Use pointer events instead of a drag dependency

Use React pointer handlers on the DemoWeb Card surface to track pointer down, move, up, cancel, and lost capture. This matches the separate web-native app boundary and avoids adding `@dnd-kit`, Framer Motion, or Gesture Handler to DemoWeb for one bounded card interaction.

Alternative considered: add a gesture or animation library. Rejected because the behavior is single-surface horizontal drag and CSS variables plus pointer capture are enough.

### Keep drag state local to `DemoExperience`

Track the active pointer, drag origin, current `translateX`, and drag status in `DemoExperience`. The Card phase already owns `currentIndex`, `answers`, `cardStage`, timers, and `handleAnswer`, so keeping drag there avoids new global state or cross-component protocol.

Alternative considered: create a reusable `DraggableCard` component immediately. Rejected unless implementation complexity grows, because this is a DemoWeb-only interaction and not yet a shared pattern.

### Drive visual feedback through CSS variables

Set CSS custom properties or inline styles for `--card-drag-x`, `--card-drag-progress`, and directional opacity. CSS should apply transform, cursor, semantic background interpolation or state classes, swipe labels, and spring-back transitions. This keeps motion in the existing CSS layer and avoids duplicating keyframe names in TypeScript.

Alternative considered: update React state on every pointer move and branch class names for every visual state. Rejected because pointer movement should stay lightweight and avoid unnecessary render churn.

### Commit drag through the existing answer path

When release crosses the threshold, map right drag to `ja-fiz` and left drag to `preciso-melhorar`, then call the same answer commit path used by buttons. Button answers and drag answers should both update `answers`, play deck-complete only on the final Card, transition to sorting, and keep per-card answers silent.

Alternative considered: create a separate drag answer path. Rejected because it risks drift in final-card handling and Sonic Feedback rules.

### Match production web behavior, not native-only rotation

The production Card Screen rotates dragged cards on native, but uses no drag rotation on web. DemoWeb should match the production web-rendered behavior: horizontal translation, semantic tinting, labels, cursor, response wave, and answer exit without live rotation.

Alternative considered: add small rotation for delight. Rejected because the request is parity with the full app and the production web path intentionally avoids rotation.

## Risks / Trade-offs

- Pointer capture bugs on touch browsers -> handle pointer cancel and lost capture by resetting drag state and returning the card to rest.
- Drag may conflict with button clicks inside the card -> attach drag only to the card surface, ignore drag start from interactive controls, and keep buttons functional.
- CSS color interpolation support can vary -> prefer threshold-driven overlay opacity or class-based semantic surfaces if `color-mix()` is not enough for live interpolation.
- Over-animating answer feedback can make the demo feel slower -> keep durations aligned with production values: enter around 220ms, response wave around 220ms, fly-out around 300ms, opacity around 260ms.
- Reduced-motion mode could still receive pointer movement -> allow dragging as input, but skip decorative transitions and advance immediately on threshold commit.

## Migration Plan

No data migration is needed. The change is isolated to DemoWeb UI behavior. Rollback is to remove the pointer handlers, drag CSS, and swipe labels while keeping the existing click-driven answer flow.

## Open Questions

- None. The parity target is the production web-rendered Card Screen behavior.
