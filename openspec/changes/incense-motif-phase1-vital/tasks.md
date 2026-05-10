## 1. Theme Tokens

- [x] 1.1 Add ember family colors to `src/theme/tokens.ts`: `ember`, `emberGlow`, `ash`, `singed`, `paperBurn`
- [x] 1.2 Verify all new tokens meet WCAG AA contrast against their intended backgrounds (ember on white, ash on paper, etc.)
- [x] 1.3 Export new tokens alongside existing ones — no renaming or removing existing tokens

## 2. IncenseStick Component

- [x] 2.1 Create `src/components/IncenseStick.tsx` with props: `currentIndex`, `totalCount`, `style`
- [x] 2.2 Implement three-zone layout: burnt (ink), ember (warm amber), unburnt (ash/paper)
- [x] 2.3 Implement ember position calculation from `currentIndex / totalCount`
- [x] 2.4 Add animated ember transition when `currentIndex` changes (300ms ease-out-quart via Reanimated)
- [x] 2.5 Add ember breath pulse: opacity 0.85-1.0 over 4s sin cycle
- [x] 2.6 Support reduced motion: skip breath pulse, instant position transitions
- [x] 2.7 Width: 3-4dp, positioned at left content margin
- [x] 2.8 Add accessibility label: "Progresso: X de Y" with live region announcement on change

## 3. SmokeBackground Component

- [x] 3.1 Create `src/components/SmokeBackground.tsx` with props: `intensity`, `minHeight`, `style`, `columns`
- [x] 3.2 Port seeded PRNG (`mulberry32`) from DitherBackground for deterministic generation
- [x] 3.3 Generate column-based dot layout: 3 vertical columns, dots denser at bottom, fading toward top
- [x] 3.4 Implement staggered breath animation: columns breathe in offset waves (phase-shifted sin cycles)
- [x] 3.5 Use `COLORS.ink` or `COLORS.ash` for dot color with opacity variation (0.12-0.35 base)
- [x] 3.6 Respect reduced motion: static opacity, no animation cycles
- [x] 3.7 Performance: match or beat DitherBackground dot count (max ~100 animated dots)

## 4. Card Screen Integration

- [x] 4.1 Import `IncenseStick` into `src/screens/CardScreen.tsx`
- [x] 4.2 Position IncenseStick at left margin, full card content height
- [x] 4.3 Wire `currentIndex` and `deck.cards.length` to IncenseStick
- [x] 4.4 Replace swipe glow colors: right (ja fez) uses `COLORS.ember` tint, left (preciso melhorar) stays cool
- [x] 4.5 Adjust card content left padding to accommodate the 3-4dp stick width
- [x] 4.6 Verify swipe gesture still works with IncenseStick present (pointerEvents="none" on the stick)

## 5. Home Screen Integration

- [x] 5.1 Import `SmokeBackground` into `src/screens/HomeScreen.tsx`
- [x] 5.2 Position at viewport bottom, extending upward (replacing the removed DitherBackground placement)
- [x] 5.3 Pass `intensity={0.85}` and `minHeight={280}` matching the previous DitherBackground config
- [x] 5.4 Replace `COLORS.successFill` references with ember-toned expressions where appropriate (deck card completed state)

## 6. Review Screen Integration

- [x] 6.1 Update review item border colors: verified items get `COLORS.ember` tint, gap items keep cool `COLORS.heavyRule`
- [x] 6.2 Ensure state indicators (verified pill, warning pill) use ember/ash family instead of flat green/amber
- [x] 6.3 Verify contrast ratios on all modified surfaces

## 7. Cleanup & Verification

- [x] 7.1 Delete `src/components/DitherBackground.tsx` (no longer imported anywhere)
- [x] 7.2 Run TypeScript type check (`npx tsc --noEmit`)
- [x] 7.3 Test on web target (Expo web) for layout and animation
- [ ] 7.4 Verify reduced motion: animations should be static when OS accessibility setting is enabled
- [ ] 7.5 Verify no animation frame drops on target device class