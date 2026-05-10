## 1. Fix Gesture Conflict — Pan vs ScrollView

- [x] 1.1 Add `isDragging` state (`useState(false)`) to track when a horizontal Pan gesture is active
- [x] 1.2 In the Pan gesture `onStart` callback, set `isDragging` to `true` via `runOnJS`
- [x] 1.3 In the Pan gesture `onEnd` and `onFinalize` callbacks, set `isDragging` to `false` via `runOnJS`
- [x] 1.4 Pass `scrollEnabled={!isDragging}` to the inner `ScrollView` so it stops capturing pointer events during a horizontal drag
- [x] 1.5 Verified on web: click-and-drag moves the card, card follows mouse in real-time with rotation, snaps back below threshold, flies off past threshold. ScrollView correctly disabled during drag.

## 2. Add Grab / Grabbing Cursor for Web

- [x] 2.1 Create a `webCursorStyle` using `Platform.select` that returns `{ cursor: 'grab' }` on web and `{}` on native
- [x] 2.2 Create a `webGrabbingStyle` using `Platform.select` that returns `{ cursor: 'grabbing' }` on web and `{}` on native — apply conditionally when `isAnimating || isDragging`
- [x] 2.3 Merge both cursor styles into the `Animated.View` card style array

## 3. Add Hover Scale on Web

- [x] 3.1 Add `isHovered` state (`useState(false)`) to track mouse hover on the card
- [x] 3.2 Add `onMouseEnter` / `onMouseLeave` handlers on the `GestureDetector` wrapper `View` (web-only via `Platform.select`) that toggle `isHovered`
- [x] 3.3 Apply a subtle `transform: [{ scale: 1.01 }]` style to the card when `isHovered && !isAnimating && !isDragging` (static transform, no animation needed)

## 4. Platform-Aware Hint Text

- [x] 4.1 Replace the hardcoded "Swipe ← → para responder" hint text with `Platform.select({ web: 'Arraste ← → para responder', default: 'Swipe ← → para responder' })`

## 5. Test on Both Platforms

- [x] 5.1 Run on web (`npm run web`), verify: grab cursor on hover, card follows mouse on click-and-drag, grabbing cursor during drag, hint text says "Arraste", swipe labels ("JÁ FIZ" / "PRECISO MELHORAR") appear with correct opacity, card snaps back or flies off at threshold, vertical scroll still works when not dragging horizontally
- [x] 5.2 Run on mobile, verify: swipe still works identically, no cursor side effects, hint text still says "Swipe", no hover artifacts on touch