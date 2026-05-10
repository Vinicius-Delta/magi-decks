## Context

Gap Assessment is a React Native + Expo app with three screens: Home (deck selection), Card (swipe assessment), and Review (flagged items). The visual system uses warm paper canvas (#FBF8F3), near-black ink (#171311), ember/ash accent tones, and monochrome hierarchy. The `@paper-design/shaders-react` package (v0.0.76) is already listed in `package.json` but no shader component has been integrated yet.

The shader to integrate is **smoke-ring** from `@paper-design/shaders-react`, configured with these parameters from the user-specified URL:
- `colors={["#ffffff"]}`, `colorBack="#000000"` (default high-contrast — must be adapted)
- `noiseScale=3.05`, `noiseIterations=8`, `radius=0.25`, `thickness=0.71`, `innerShape=1.14`
- `speed=1.34`, `scale=0.8`, `rotation=36`
- `offsetX=0`, `offsetY=0`

These parameters produce a defined, slowly rotating smoke ring effect. The visual question is how to adapt the colors to the paper/ink palette.

## Goals / Non-Goals

**Goals:**
- Add a persistent, ambient smoke-ring shader background visible across all screens
- Adapt shader colors to the warm paper/ink palette so the effect feels native, not overlaid
- Ensure the shader animates smoothly at 60fps on web target
- Keep the shader subtle — atmospheric, not distracting
- Prevent the shader from interfering with content readability or touch interactions

**Non-Goals:**
- No shader on native (React Native) — WebGL shader components are web-only; native shows the flat canvas background as-is
- No changes to data model, storage, or navigation
- No new screens or user interactions
- No dark mode or theme switching

## Decisions

**Shader colors adapted to paper/ink palette**
- *Rationale:* The default white-on-black is a high-contrast demo look. For the app's warm paper canvas, the shader ring should use the `ink` color (#171311) on the `paperBurn` surface (#F6EFE5), with a reduced `colorBack` opacity that lets the actual canvas color show through. This makes the smoke feel like ink diffusing on paper rather than neon on black.
- *Adaptation:* `colors={["#171311"]}` (ink), `colorBack="#F6EFE5"` (paperBurn) — but since we want the real app background to show through, we'll wrap the shader in a container with reduced opacity (~0.15-0.2) so it's a texture, not a solid backdrop.

**Shader mounted at App level, not per-screen**
- *Rationale:* Mounting the shader once in `App.tsx` behind the `NavigationContainer` avoids re-mounting on every screen transition. The shader runs continuously as an ambient layer. Screen transitions (slide_from_right, fade) naturally reveal/hide content over the persistent shader.
- *Alternative considered:* Per-screen background — rejected because it causes re-mount flicker and unnecessary GPU state resets.

**Performance safeguards**
- *Rationale:* The `SmokeRing` component accepts `maxPixelCount` and `minPixelRatio` props. On mobile webview targets, we cap `maxPixelCount` at a reasonable value to prevent frame drops. The shader runs on a separate GPU context and shouldn't affect React's JS thread.

**Web-only rendering**
- *Rationale:* `@paper-design/shaders-react` renders via WebGL canvas, which works on React Native Web but not on native platforms. On iOS/Android, the component renders nothing visible — the flat `COLORS.canvas` background remains. This is acceptable because the primary validation target is web.

## Risks / Trade-offs

- **[Risk]** Shader may cause frame drops on low-end web devices → *Mitigation:* Use `maxPixelCount` to limit resolution. Test on target class. If stuttering occurs, reduce `noiseIterations` to 4.
- **[Risk]** Shader opacity may make text unreadable → *Mitigation:* Opacity is capped at 0.15-0.2. Content renders in a higher z-index layer above the shader with `COLORS.canvas` or `COLORS.surface` backgrounds on cards/containers, providing full contrast.
- **[Risk]** WebGL context conflicts with other canvas elements → *Mitigation:* No other canvas elements exist in the app. Single shader instance, no conflict.
- **[Risk]** Native renders blank where shader should be → *Mitigation:* Accepted. The app background remains `COLORS.canvas` (#FBF8F3) which is the intended fallback. The shader is atmospheric enhancement for web only.

## Implementation Plan

### ShaderBackground Component (`src/components/ShaderBackground.tsx`)

A wrapper component that:
- Imports `SmokeRing` from `@paper-design/shaders-react`
- Positions absolutely with `flex: 1` to fill the viewport behind all content
- Configures the shader with adapted ink-on-paper colors at low opacity
- Passes the specified parameters (noiseScale, noiseIterations, radius, thickness, innerShape, speed, scale, rotation)
- Uses `pointerEvents="none"` so touch interactions pass through to content above
- Applies `opacity: 0.15` to the container for subtlety

```tsx
<SmokeRing
  style={{ position: 'absolute', inset: 0 }}
  colors={["#171311"]}
  colorBack="#F6EFE5"
  noiseScale={3.05}
  noiseIterations={8}
  radius={0.25}
  thickness={0.71}
  innerShape={1.14}
  speed={1.34}
  scale={0.8}
  rotation={36}
/>
```

### App.tsx Integration

Wrap `NavigationContainer` with the `ShaderBackground` positioned absolutely:
- `ShaderBackground` renders at z-index 0
- `NavigationContainer` renders at z-index 1 (or just naturally appears above the absolute-positioned shader)
- The app background remains `COLORS.canvas` so the shader blends on top of it

### Screen Adjustments

No changes to screen components. The shader is positioned absolutely behind all content. Existing screen backgrounds (`COLORS.canvas`, `COLORS.surface`) provide the content layer. The shader peeks through where content has no opaque background or at screen edges.

## Token Additions

No new tokens needed. The shader uses existing `COLORS.ink` and `COLORS.paperBurn` values directly in its props.