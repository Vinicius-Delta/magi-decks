## Context

Gap Assessment is a React Native + Expo mobile app (TypeScript) with three screens: Home (deck selection), Card (swipe-based assessment), and Review (flagged items). The visual system is "Utilitário E-Ink Tático" — warm paper canvas (#FBF8F3), near-black ink (#171311), heavy-rule borders, monochrome hierarchy with semantic green/amber for state.

The DitherBackground component (random animated dot-triangles) has already been removed from HomeScreen. This change builds three new visual capabilities on top of the existing monochrome foundation, introducing warmth as a structural language rather than decoration.

The app uses react-native-reanimated for animations, react-native-gesture-handler for swipe, and AsyncStorage for local persistence. All screens use shared theme tokens from `src/theme/tokens.ts`.

## Goals / Non-Goals

**Goals:**
- Make progress through the assessment feel embodied — like an incense stick burning down, not a form filling in
- Give state indicators atmospheric warmth (ember) or coolness (ash) instead of flat fills
- Create a background texture on Home that rises like incense smoke — structured, not random
- Maintain WCAG AA contrast for all text on all states
- Keep 60fps animation performance on target devices
- Preserve the existing content, copy, and interaction model — only visual/atmospheric layers change

**Non-Goals:**
- No new copy, labels, or text content
- No changes to data model, storage, or navigation
- No dark mode or theme switching
- No changes to the assessment logic or card content
- No network or backend changes

## Decisions

**Incense Stick as left-margin vertical element**
- *Rationale:* The left margin is available space that doesn't compete with card content. A vertical element naturally maps to "burning down" (top = past, bottom = future). This is more embodied than a top-aligned progress bar.
- *Alternative considered:* Top progress bar — rejected because it reads as form completion, not ritual progress.

**Ember expressed through opacity gradient, not neon fill**
- *Rationale:* The warm glow should feel like the paper itself is warm at that point, not like a light was turned on. A subtle radial warmth (opacity + warm color shift) maintains the paper-canvas aesthetic.
- *Alternative considered:* Bright ember fill with contrast border — rejected because it breaks the paper-canvas feel.

**Smoke as organized dither columns, not illustrated wisps**
- *Rationale:* The existing dither system already proved that structured noise works on the paper canvas. Organizing the dots into vertical columns with directional fade preserves the generative, algorithmic feel while adding "rising" as a structural metaphor. It also avoids the slippery slope of SVG smoke illustration.
- *Alternative considered:* SVG smoke trails with path animation — rejected because it introduces a different visual language (illustration) into a system built on generative texture.

**Reusing existing animation infrastructure (Reanimated)**
- *Rationale:* The app already uses react-native-reanimated for all animations. Adding SharedValue-driven animations for the incense stick ember pulse and smoke column breath cycles keeps the bundle lean and the animation system consistent.

## Risks / Trade-offs

- **[Risk]** Incense stick margin may reduce card content width on narrow devices → *Mitigation:* Position the stick at the left screen edge (under safe area), not inside the content padding. Width is 3-4dp — negligible even on 320px screens.
- **[Risk]** Ember glow warmth may lack sufficient contrast for accessibility → *Mitigation:* Ember state always includes a text label (existing counters/labels) and opacity variation in addition to color. Never rely on color alone.
- **[Risk]** Smoke dither columns may cause frame drops on low-end devices → *Mitigation:* Reuse the same dot-count and animation approach as the previous DitherBackground (18 triangles worth of dots, Reanimated SharedValues). Organized differently does not mean more expensive.
- **[Risk]** The incense motif may feel too atmospheric for an "instrument" → *Mitigation:* Every motif carries information (progress, state, texture). If any element is purely decorative, it should be removed during implementation review.

## Implementation Plan

### Theme Token Additions (`src/theme/tokens.ts`)

Add an ember/ash family:
```
ember: '#A67C52'         — warm amber for active/completed states
emberGlow: '#8B6914'     — stronger amber for the ember tip
ash: '#8B8680'            — cool neutral for gap/pending states
singed: '#E8DDD0'         — warm paper edge for completion borders
paperBurn: '#FAF5ED'      — slightly warmer canvas (if needed)
```

### Incense Stick Component (`src/components/IncenseStick.tsx`)

A React Native component using Reanimated:
- Props: `currentIndex`, `totalCount`, `style`
- Renders a vertical bar (3dp wide, full content height)
- Three zones: burnt (dark ink), ember (warm amber with subtle pulse), unburnt (paper/ash)
- Ember position calculated from `currentIndex / totalCount`
- Animated transition when `currentIndex` changes (300ms ease-out-quart)
- Ember breathes: opacity 0.85-1.0 over a 4s sin cycle
- Respects reduced motion preference

### Smoke Background Component (`src/components/SmokeBackground.tsx`)

A replacement for DitherBackground:
- Props: `intensity`, `minHeight`, `style`, `columns` (default 3)
- Generates 3-4 vertical columns of dot clusters using the existing seeded PRNG
- Each column rises: dots are denser at the bottom, fade toward the top
- Column positions: distributed across the viewport width with variance
- Breath animation: same sin-cycle approach as DitherBackground, but columns breathe in staggered waves
- Uses existing `COLORS.ink` or a new `COLORS.ash` for dot color
- Respects reduced motion preference

### Card Screen Integration (`src/screens/CardScreen.tsx`)

- Add `IncenseStick` to the left margin
- Replace flat swipe glow colors with ember (right/ja fiz) and cool ash (left/preciso melhorar)
- Adjust content padding to accommodate the stick

### Home Screen Integration (`src/screens/HomeScreen.tsx`)

- Add `SmokeBackground` in place of the removed `DitherBackground`
- Replace flat `successFill` references with ember-toned alternatives where they appear

### Review Screen Integration (`src/screens/ReviewScreen.tsx`)

- Ember-warm borders on verified items ("já fiz")
- Cool-ash borders on gap items ("preciso melhorar")