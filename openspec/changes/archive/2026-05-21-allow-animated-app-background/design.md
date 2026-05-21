## Context

The app currently mounts one shared `ShaderBackground` behind Home, Card, and Review. The active `app-background` spec requires that background to be static, non-interactive, paper-toned, and free of the removed smoke-ring/WebGL shader.

This change keeps the shared background architecture but allows standard React Native/Expo animation layers, so the app can gain atmosphere without returning to shader dependency or distracting from diagnostic content.

## Goals / Non-Goals

**Goals:**

- Allow lightweight animated motion in the shared background across Home, Card, and Review.
- Preserve pointer/touch pass-through behavior.
- Preserve readability for deck cards, answer controls, and review content.
- Respect reduced-motion preferences by reducing or stopping animation.
- Avoid WebGL and the removed smoke-ring shader path.

**Non-Goals:**

- Do not add new routes, storage, analytics, or content behavior.
- Do not introduce a new rendering dependency beyond existing React Native, Expo, and Reanimated capabilities.
- Do not redesign foreground cards, navigation, or review content as part of the background change.

## Decisions

- Use the existing shared background component as the implementation seam. This keeps the behavior global without touching each screen individually.
- Use standard layered views and gradients for motion instead of WebGL. This preserves compatibility with platforms that lack shader support.
- Treat reduced motion as a first-class state. Normal mode may animate slowly; reduced-motion mode must render static or meaningfully less animated layers.
- Keep the palette paper-led and restrained. Motion may use warm paper, ember, and deck-family tones at low opacity, but not neon, glass, or saturated decorative effects.

## Risks / Trade-offs

- Background motion could compete with assessment tasks. Mitigation: constrain opacity, speed, and contrast, then verify foreground readability on Home, Card, and Review.
- Global animation could affect low-end devices. Mitigation: animate transform/opacity only and avoid layout animation, shader work, or expensive blur.
- Reduced-motion handling could regress if background animation is implemented separately from the existing preference hook. Mitigation: route the implementation through the shared reduced-motion behavior.
