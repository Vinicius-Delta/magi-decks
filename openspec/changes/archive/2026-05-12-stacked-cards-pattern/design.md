## Context

The current `GapAssessment/src/screens/CardScreen.tsx` provides an interactive flashcard interface where interactions (pan gestures) are tied to a singular `<GestureDetector>`. Visually, the single-card layout lacks the depth characteristic of most polished spaced-repetition applications. Instead of rendering the complete actual subsequent cards from the deck (which impacts layout performance and memory), we will create static decoy cards styled through CSS positioning arrays to present a 3D stacked aesthetic beneath the primary card.

## Goals / Non-Goals

**Goals:**
- Provide visual feedback that there are more cards remaining through a physical stacking illusion.
- Maintain existing PanGestureHandler fluidity and responsiveness.
- Eliminate visual artifacts when swiping without blocking new hint fadings.

**Non-Goals:**
- Real-time rendering of subsequent actual deck object data visually beneath the top card.
- Animated dynamic repositioning of the stacked cards down to front. The deck stack remains static decoratively beneath the interaction layer.

## Decisions

- **Container Abstraction**: Extrapolate the current `<GestureDetector>` card layer out into a `cardStackContainer`. This ensures the decorative cards live in the exact same flex layout wrapper size constraints.
- **Static Decoys vs Real Elements**: We decided to implement `decorativeCardFront` and `decorativeCardBack` as static `<View>`s without dynamic content to drastically reduce complexity and avoid layout lag.
- **Z-Index Layering**: The primary gesture-driven card receives `zIndex: 3`, the front decorative `zIndex: 2`, and back decorative `zIndex: 1`.
- **Absolute Positioning Constraints**: Decorative layers exist outside standard flex flow (`position: 'absolute'`), applying transforms like `scale: 0.95`, `top: 4` alongside `opacity` drops to render depth seamlessly.

## Risks / Trade-offs

- **Risk**: Absolute positioning of decorative cards could result in layout clipping if the parent container doesn't align appropriately with the surrounding segmented bar.
  - *Mitigation*: Ensure `cardStackContainer` inherits the exact `flex: 1` structure formerly occupied directly by the primary interactive card layer.
- **Trade-off**: The dummy cards behind the primary stack won't show real subsequent card text snippets during half-swipes. However, this is largely unnoticeable given screen timing and opacity layers.
