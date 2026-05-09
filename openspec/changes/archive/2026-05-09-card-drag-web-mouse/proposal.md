## Why

On mobile, dragging cards feels like Tinder — the card follows your finger, rotates, and snaps. On web, the card doesn't move at all when you click-and-drag. The `ScrollView` inside the card intercepts mouse drag events for scrolling, so the `Pan` gesture never fires. The result is a broken web experience where the primary interaction simply doesn't work.

## What Changes

- Fix the gesture conflict: make horizontal Pan take priority over ScrollView on web so the card follows the mouse pointer in real-time
- Add `cursor: grab` / `cursor: grabbing` so web users see the card is draggable
- Add a subtle hover scale (1.01×) so cards feel interactive on mouse-over
- Change hint text from "Swipe ← →" to "Arraste ← →" on web (Portuguese for "Drag")
- Keep mobile behavior identical — no regressions

## Capabilities

### New Capabilities
- `web-card-drag`: Tinder-style card drag on web — the card follows the mouse pointer in real-time, with grab cursor, hover scale, and horizontal Pan taking priority over vertical scroll

### Modified Capabilities
- `deck-assessment`: Card screen gesture handling now works correctly on both touch and mouse input

## Impact

- Only `CardScreen.tsx` is modified
- No data or storage changes
- No new dependencies
- Web drag feels like mobile swipe — card follows pointer, rotates, and snaps
- Mobile behavior is unchanged