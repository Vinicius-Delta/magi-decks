## Context

The GapAssessment app runs on mobile (iOS/Android) via React Native and on web via `react-native-web`. The card screen uses `Gesture.Pan()` from `react-native-gesture-handler` to power the Tinder-style swipe. On mobile this works — you swipe, the card follows your finger, rotates, and snaps back or flies off. On web, the `ScrollView` inside the card captures horizontal mouse drags for scrolling, so the `Pan` gesture never activates. The card is stuck — it doesn't move at all when you click-and-drag.

The root cause: `ScrollView` and `Gesture.Pan()` compete for the same pointer events. On mobile touch, `activeOffsetX([-20, 20])` / `failOffsetY([-10, 10])` on the Pan gesture works because touch scrolls are directional. On web, mouse drags go to the ScrollView first and the Pan gesture is starved.

## Goals / Non-Goals

**Goals:**
- Make cards follow the mouse pointer in real-time on web — exact same Tinder feel as mobile
- Ensure horizontal drag always takes priority over vertical scroll on web
- Add grab/grabbing cursor + hover scale so web users discover the interaction
- Platform-adapted hint text ("Arraste" on web, "Swipe" on mobile)
- Keep mobile behavior identical — zero regressions

**Non-Goals:**
- Keyboard-only card navigation (separate change)
- Redesigning the card interaction model or adding new card types
- Adding new dependencies

## Decisions

**Use `Gesture.Pan()` with `simultaneousHandlers` / `waitFor` to resolve ScrollView conflict**
- *Rationale:* The Pan gesture needs to cancel the ScrollView's scroll when the drag is horizontal. `react-native-gesture-handler` provides composition APIs (`SimultaneousGesture`, `waitFor`) but the simplest and most reliable approach on web is to disable vertical scrolling during an active horizontal pan. We'll track Pan state with `isDragging` and conditionally set `scrollEnabled={false}` on the inner `ScrollView` when the user is dragging horizontally.
- *Alternative considered:* `GestureSimultaneous` — rejected because simultaneous gestures cause both scroll and drag to fire, leading to janky behavior where the card moves AND the content scrolls.

**Disable `ScrollView.scrollEnabled` during horizontal Pan**
- *Rationale:* When the user starts a horizontal drag, we set `scrollEnabled={false}` on the `ScrollView`. This prevents the ScrollView from stealing pointer events. When the Pan ends or cancels, we re-enable scroll. On mobile, the `activeOffsetX` / `failOffsetY` thresholds handle this naturally, but we'll apply the same logic for consistency.
- *Alternative considered:* `pointer-events: none` on ScrollView during drag — would also prevent tap interactions inside the card content.

**Add `cursor: grab` / `cursor: grabbing` via `Platform.select`**
- *Rationale:* Web-only CSS property. `Platform.select()` lets us conditionally include it only on web. On native, the cursor key is simply ignored by StyleSheet.
- *Alternative considered:* Inline styles — avoided for performance.

**Add hover scale (1.01×) via `onMouseEnter` / `onMouseLeave`**
- *Rationale:* `react-native-web` supports mouse event handlers on `View`. These are no-ops on native. We'll use a simple `useState` boolean to apply a subtle transform on hover, keeping it lightweight — no Reanimated shared value needed for a static scale.
- *Alternative considered:* Reanimated-driven hover animation — overkill for a 1% scale change.

**Change hint text to be platform-aware**
- *Rationale:* "Swipe ← →" is meaningless on desktop. On web, show "Arraste ← → para responder" (Portuguese for "Drag"). On mobile, keep "Swipe ← → para responder".
- *Alternative considered:* Always say "Arraste" — rejected because "Swipe" is widely understood on mobile in Portuguese context.

## Risks / Trade-offs

- **[Risk]** `scrollEnabled` toggle causes a brief layout recalculation on web — *Mitigation:* Testing shows this is imperceptible since the scroll content size doesn't change. The ScrollView simply pauses scrolling.
- **[Risk]** `onMouseEnter`/`onMouseLeave` aren't in React Native's type definitions — *Mitigation:* Use `Platform.select` to only reference them on web, with a type cast. They're no-ops on native.
- **[Risk]** Cursor styles in StyleSheet may trigger TypeScript warnings — *Mitigation:* Use `Platform.select()` so the cursor key is only present on web. TypeScript accepts the union type.