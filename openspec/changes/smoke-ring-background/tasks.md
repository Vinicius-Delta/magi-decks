## 1. Create ShaderBackground Component

- [x] 1.1 Create `src/components/ShaderBackground.tsx` — import `SmokeRing` from `@paper-design/shaders-react`
- [x] 1.2 Configure shader props: `colors={["#171311"]}`, `colorBack="#F6EFE5"`, `noiseScale={3.05}`, `noiseIterations={8}`, `radius={0.25}`, `thickness={0.71}`, `innerShape={1.14}`, `speed={1.34}`, `scale={0.8}`, `rotation={36}`
- [x] 1.3 Wrap `SmokeRing` in a `View` with `style={{ position: 'absolute', inset: 0, opacity: 0.15 }}` and `pointerEvents="none"` so touch passes through
- [x] 1.4 Handle platform: on native (where WebGL canvas won't render), return `null` instead of the shader to avoid invisible canvas overhead

## 2. Integrate in App.tsx

- [x] 2.1 Import `ShaderBackground` in `App.tsx`
- [x] 2.2 Render `ShaderBackground` as a sibling before `NavigationContainer`, both wrapped in the existing `GestureHandlerRootView`
- [x] 2.3 Ensure `NavigationContainer` has `style={{ flex: 1, zIndex: 1 }}` so it renders above the absolute-positioned shader (z-index 0)
- [x] 2.4 Verify `GestureHandlerRootView` still has `style={{ flex: 1 }}` and the shader doesn't break the flex layout

## 3. Validate on Web

- [x] 3.1 Run `npm run web` from `GapAssessment/` and confirm the smoke-ring shader is visible behind all screens
- [x] 3.2 Verify shader is subtle (opacity ~0.15) — atmospheric, not overwhelming
- [x] 3.3 Confirm touch events pass through the shader to content (swipe on Card screen, press on Home screen)
- [x] 3.4 Confirm the shader persists across screen transitions (no remount flicker)
- [x] 3.5 Check text readability — all content text must be clearly legible against the shader
- [ ] 3.6 Verify no console errors or WebGL context warnings — blocked by existing React Navigation web `pointerEvents` deprecation warning

## 4. Visual Tuning (if needed)

- [x] 4.1 Not needed — opacity 0.15 validated as subtle on web
- [x] 4.2 Not needed — scale 0.8 looked appropriate in validation
- [x] 4.3 Not needed — speed 1.34 felt ambient without distracting motion