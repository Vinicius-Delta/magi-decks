## 1. Theme Token Expansion

- [x] 1.1 Add Phase 2 color tokens to `src/theme/tokens.ts`: `ritualPause`, `emberSoft`, `ashCool`, `paperSinged`
- [x] 1.2 Verify all new tokens meet WCAG AA contrast against their intended backgrounds
- [x] 1.3 Document token naming convention: semantic role names (ember, ash) not color descriptions (amber, grey)

## 2. RitualTransition Component

- [x] 2.1 Create `src/components/RitualTransition.tsx` with props: `children`, `isActive`, `direction`, `duration`
- [x] 2.2 Implement outgoing card animation: opacity mask clearing top-to-bottom over 200-300ms, ease-out-quart
- [x] 2.3 Implement incoming card animation: opacity fade-in from 0 to 1 over 200-300ms, ease-out-quad, no translation
- [x] 2.4 Add total transition budget: 400-600ms from swipe completion to next card interactive
- [x] 2.5 Support reduced motion: instant swap (0ms), no fade or gradient
- [ ] 2.6 Test with Reanimated SharedValues for 60fps performance

## 3. IncenseStick Brand Anchor Variant

- [x] 3.1 Add `variant` prop to `src/components/IncenseStick.tsx`: `'card' | 'brand'`
- [x] 3.2 Implement `brand` variant: shorter height matching Home header, positioned alongside title
- [x] 3.3 Brand variant burn level = overall deck completion ratio (0/2, 1/2, 2/2)
- [x] 3.4 Brand variant ember tip always glows faintly (even at 0%) — incense is lit
- [x] 3.5 Test both variants render correctly without layout conflicts

## 4. Home Screen Integration

- [x] 4.1 Add `IncenseStick variant="brand"` to HomeScreen header, left of "Baltazar" title
- [x] 4.2 Position stick within existing header padding — no additional width allocation needed
- [x] 4.3 Add 2px singed-edge gradient to completed deck cards (top border only)
- [x] 4.4 Implement singed edge as `linearGradient` from `ember` (opacity 0.6) to `surface`
- [x] 4.5 Verify existing card layout and spacing is preserved for incomplete deck cards (no singed edge)

## 5. Card Screen Integration

- [x] 5.1 Import `RitualTransition` into `src/screens/CardScreen.tsx`
- [x] 5.2 Wrap card content area with `<RitualTransition>` — outgoing on swipe completion, incoming on new card mount
- [x] 5.3 Replace the current instant `goToNext` call with: activate outgoing transition → hold → swap content → activate incoming transition
- [x] 5.4 Ensure swipe gesture remains responsive during transition (the gesture triggers the transition, not waits for it)
- [x] 5.5 Verify card index updates correctly after transition completes (no off-by-one errors)

## 6. Visual Consistency Review

- [x] 6.1 Verify ember family tokens are used consistently across all screens (no hardcoded color values)
- [x] 6.2 Verify Phase 1 ember state and Phase 2 ritual tokens don't clash or create confusing visual hierarchy
- [x] 6.3 Check that the brand anchor stick on Home and the progress stick on Card feel like the same visual language
- [ ] 6.4 Verify singed edge on completed cards reads as a deliberate mark, not a rendering bug (test on physical device at arm's length)

## 7. Cleanup & Verification

- [x] 7.1 Run TypeScript type check (`npx tsc --noEmit`)
- [x] 7.2 Test complete flow on Expo web: Home → Card → Review → Home
- [ ] 7.3 Verify reduced motion: all transitions should be instant when OS setting is enabled
- [ ] 7.4 Verify no frame drops during card transitions on target device class
- [x] 7.5 Verify brand anchor accessibility: add label "Progresso geral: X de Y decks concluídos"