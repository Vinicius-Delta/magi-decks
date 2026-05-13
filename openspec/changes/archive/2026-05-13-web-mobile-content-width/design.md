## Context

Gap Assessment runs as a React Native app on native platforms and through `react-native-web` on web. The current app shell renders the `ShaderBackground` full-screen, then places the navigation container in a full-width foreground `View`. Individual screens already carry mobile-first spacing and card layouts, so constraining the whole foreground app surface is lower risk than editing each screen.

## Goals / Non-Goals

**Goals:**
- Center the web foreground app content in desktop browsers.
- Cap that foreground content at `480px`.
- Keep the content fluid below `480px` so narrow browser/mobile web viewports still fill the viewport.
- Keep the shader/background full-screen.
- Leave native iOS and Android behavior unchanged.

**Non-Goals:**
- Redesigning Home, Card, Review, loading, or error states.
- Changing screen-level spacing, typography, copy, gestures, routes, storage, or deck data beyond a targeted width fix if verification exposes overflow.
- Adding a browser chrome frame, device mockup, or decorative border.

## Decisions

- Apply the constraint in `GapAssessment/App.tsx` around the `NavigationContainer`.
  - Rationale: this is the shared shell for all screens, so the behavior remains consistent and avoids duplicating max-width styles across screens.
  - Alternative considered: add max-width styles to each screen. Rejected because it is more code and easier to drift between screens.
- Gate the style with `Platform.OS === 'web'`.
  - Rationale: native platforms should continue using the full device viewport.
  - Alternative considered: reuse the style everywhere. Rejected because native devices already provide the intended mobile-width viewport.
- Bound the web max width to `min(windowWidth, 480)`.
  - Rationale: this preserves the `480px` desktop cap while preventing narrow web viewports from holding a 480px layout and clipping content.
  - Alternative considered: rely only on `width: '100%'` with `maxWidth: 480`. Rejected after verification because `react-native-web` kept the foreground shell wider than a 390px viewport.
- Keep `ShaderBackground` outside the constrained foreground frame.
  - Rationale: the atmospheric web treatment should still fill the browser window while the actual app remains phone-like.
  - Alternative considered: constrain the background too. Rejected because it would create an unnecessary hard edge around the ambient layer.
- Set Home scroll content to `width: '100%'`.
  - Rationale: narrow web verification showed Home content using an intrinsic width wider than the viewport, which clipped deck cards at 390px. This keeps the screen aligned with the shell constraint without changing spacing or copy.
  - Alternative considered: add width rules to every screen preemptively. Rejected because only Home showed a concrete overflow during verification.

## Risks / Trade-offs

- **[Risk]** A screen has an implicit dependency on wide web space.
  - **Mitigation:** Verify Home, Card, Review, loading, and normal navigation after the app-shell change.
- **[Risk]** Very narrow browser widths could overflow if the frame uses a fixed width.
  - **Mitigation:** Use `width: '100%'` with `maxWidth: 480` instead of a fixed `width: 480`.
