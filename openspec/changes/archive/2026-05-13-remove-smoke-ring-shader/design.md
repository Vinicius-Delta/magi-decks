## Context

The app renders a global `ShaderBackground` behind the navigation container. That component currently combines a static paper wash, a linear atmosphere gradient, WebGL capability detection, route-driven scale animation, and two `SmokeRing` layers from `@paper-design/shaders-react`. `App.tsx` updates `targetScale` when the active route changes so the smoke rings change scale on the Card screen.

The requested change is removal of the smoke ring shader, not a redesign of the app background.

## Goals / Non-Goals

**Goals:**
- Remove all `SmokeRing` rendering and the `@paper-design/shaders-react` dependency if it becomes unused.
- Keep the existing static background feel: paper canvas, paper wash, and atmosphere gradient.
- Remove route-driven smoke scale state in `App.tsx` when it no longer affects any visible background.
- Preserve all screen content, navigation, storage, gestures, and review behavior.

**Non-Goals:**
- No new visual motif or replacement animation.
- No changes to deck content, card layout, review content, or persistence.
- No broader cleanup of unrelated design docs or archived OpenSpec changes.

## Decisions

**Keep `ShaderBackground` as the static background component.**

The component already owns the background layer and is mounted in the correct app-shell position. Keeping it avoids touching screen components and limits the implementation to removing shader-specific behavior.

Alternative considered: delete `ShaderBackground` entirely and move the static background into `App.tsx`. Rejected because it would mix presentation details into the app shell and touch more code than needed.

**Remove route-driven background scale state.**

Once the shader layers are gone, `targetScale`, `HOME_SMOKE_SCALE`, `CARD_SMOKE_SCALE`, the navigation ref, and the route-change callback no longer affect the static wash/gradient. Removing them keeps the code honest and avoids dead state updates on navigation changes.

Alternative considered: keep the prop for future animated backgrounds. Rejected because no replacement animation is requested.

**Remove the shader package only after confirming no remaining imports.**

The package should be removed from `package.json` and `package-lock.json` only if `rg` confirms there are no source imports left. This prevents breaking other work if the dependency has been reused elsewhere.

## Risks / Trade-offs

- **[Risk]** The static background may feel flatter after removing the animated rings. **Mitigation:** Keep the existing paper wash and atmosphere gradient intact.
- **[Risk]** Lockfile edits can be noisy. **Mitigation:** Use the package manager to remove the dependency after source imports are gone, then verify the diff only removes shader-related package entries.
- **[Risk]** Existing docs still mention the smoke-ring background. **Mitigation:** Treat documentation cleanup as optional follow-up unless it is required by current tests or the implementation task explicitly includes it.
