## 1. Shared Background Implementation

- [x] 1.1 Update the shared background component to render lightweight animated paper-toned gradient/view layers behind Home, Card, and Review.
- [x] 1.2 Keep the background non-interactive by preserving pointer/touch pass-through behavior.
- [x] 1.3 Implement reduced-motion handling so the background becomes static or meaningfully less animated.
- [x] 1.4 Ensure the implementation does not add WebGL, `SmokeRing`, or shader-based animation.

## 2. Verification

- [x] 2.1 Verify Home, Card, and Review foreground content remains readable over the animated background.
- [x] 2.2 Verify taps, scrolls, and swipes still reach screen content.
- [x] 2.3 Run `npm run typecheck` in `GapAssessment`.
- [x] 2.4 Run `npm run test:critical` in `GapAssessment`.
