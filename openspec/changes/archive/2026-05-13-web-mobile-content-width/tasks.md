## 1. OpenSpec Artifacts

- [x] 1.1 Create `proposal.md` for the web mobile content width change.
- [x] 1.2 Create `design.md` describing the app-shell implementation.
- [x] 1.3 Create a narrow `web-mobile-content-width` spec with web and native scenarios.

## 2. App Shell Implementation

- [x] 2.1 Add a web-only foreground frame style in `GapAssessment/App.tsx` with `width: '100%'`, `maxWidth: 480`, `alignSelf: 'center'`, and `flex: 1`.
- [x] 2.2 Apply the frame to the `NavigationContainer` wrapper while keeping `ShaderBackground` full-screen.
- [x] 2.3 Fix the Home scroll content width after narrow web verification exposed overflow.

## 3. Verification

- [x] 3.1 Run `npm test` in `GapAssessment`.
- [x] 3.2 Start Expo web and verify desktop content is centered and capped at `480px`.
- [x] 3.3 Verify below-`480px` web viewports still fill available width.
- [x] 3.4 Verify Home, Card, Review, loading, and normal navigation remain usable.
