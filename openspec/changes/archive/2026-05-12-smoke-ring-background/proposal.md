## Why

The app's visual identity — "Utilitário E-Ink Tático" — has warm paper textures and incense-stick progress, but the screens still feel flat. A living smoke-ring shader behind all three screens would add an ambient, atmospheric layer that reinforces the ritual metaphor: incense smoke drifting behind the assessment. The `@paper-design/shaders-react` package is already installed in the project but unused. This change activates it as a global background, visible across Home, Card, and Review screens.

## What Changes

- **Global SmokeRing Background**: Add the `SmokeRing` shader from `@paper-design/shaders-react` as an absolute-positioned background layer rendered behind all screen content. The shader uses the app's warm ink-on-paper palette instead of the default white-on-black.
- **App-level Wrapper**: Create a `ShaderBackground` wrapper component in `App.tsx` that renders the shader once at the navigation level, so it persists across all screens without re-mounting.
- **Adapted Shader Parameters**: Configure the smoke-ring with colors, opacity, and animation speed that blend with the paper canvas aesthetic — subtle enough to add atmosphere without competing with content.

## Capabilities

### New Capabilities
- `smoke-ring-bg`: A persistent, ambient smoke-ring WebGL shader background that renders behind all screen content, using warm paper-toned colors at reduced opacity.

## Impact

- Touches 2 files: `App.tsx` (adds background wrapper), new file `src/components/ShaderBackground.tsx`
- No data, storage, or navigation changes
- Shader renders via WebGL canvas (web) — React Native fallback shows the flat canvas color
- Performance: `maxPixelCount` cap and `minPixelRatio` config ensure smooth rendering on target devices