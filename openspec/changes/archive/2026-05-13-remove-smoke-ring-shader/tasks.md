## 1. Remove Shader Rendering

- [x] 1.1 Update `ShaderBackground` to render only the existing paper wash and atmosphere gradient, with `pointerEvents="none"` preserved.
- [x] 1.2 Remove `SmokeRing`, WebGL detection, route-scale animation state, shader constants, and shader-specific styles from `ShaderBackground`.
- [x] 1.3 Update `App.tsx` to stop tracking route-driven smoke scale and render `ShaderBackground` without shader props.

## 2. Remove Unused Dependency

- [x] 2.1 Confirm `@paper-design/shaders-react` has no remaining source imports.
- [x] 2.2 Remove `@paper-design/shaders-react` from `package.json` and `package-lock.json` if it is unused.

## 3. Verify

- [x] 3.1 Run the app test suite or targeted tests available for the app.
- [x] 3.2 Run a source search confirming no `SmokeRing` or `@paper-design/shaders-react` references remain in active app code.
- [x] 3.3 Verify the web app renders Home, Card, and Review with a static non-interactive background and no smoke-ring shader layer.
