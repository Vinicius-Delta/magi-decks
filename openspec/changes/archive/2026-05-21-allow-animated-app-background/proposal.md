## Why

The current `app-background` spec forbids background motion, but the product direction now calls for a lightweight animated atmosphere across the app. Updating the spec first keeps implementation aligned with the existing OpenSpec contract while preserving the prior decision to avoid WebGL smoke-ring shaders.

## What Changes

- Allow the shared app background behind Home, Card, and Review to animate.
- Keep the background non-interactive so taps, scrolls, and swipes continue to reach screen content.
- Keep WebGL and animated smoke-ring shader layers forbidden.
- Require reduced-motion support so motion is reduced or stopped when the user requests it.
- Require the animation to stay paper-toned and readable, using the existing restrained visual language.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `app-background`: Change the global background requirement from static-only to animated-but-non-interactive, with WebGL, readability, and reduced-motion constraints.

## Impact

- Affects the shared app background implementation, currently `GapAssessment/src/components/ShaderBackground.tsx` mounted from `GapAssessment/App.tsx`.
- No new public APIs, navigation routes, storage schemas, or backend dependencies are expected.
- Existing app interaction flows must remain unchanged.
