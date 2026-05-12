## Context

Phase 1 (incense-motif-phase1-vital) lands the incense stick progress, ember state system, and smoke background. This Phase 2 builds on those foundations to complete the "Incenso em Papel Queimado" identity. The app already has warm paper canvas, heavy-rule borders, and monochrome hierarchy. Phase 1 adds ember warmth and smoke texture. Phase 2 adds ritual pacing, burn signatures, and a brand anchor.

The card interaction in `CardScreen.tsx` currently transitions instantly when a card is swiped. The Home screen header shows "Baltazar" with a counter like "00/02" — functional but not anchored to the incense identity. Completed deck cards switch to `mutedSurface` background and `borderSoft` border — visually distinct but not expressive.

## Goals / Non-Goals

**Goals:**
- Make card transitions feel like a deliberate ceremony, not a form submission
- Give completed decks a permanent, structural visual mark (burn signature)
- Anchor the Home screen header with a vertical incense stick that doubles as progress
- Expand the color system to cover all ritual-specific states with named semantic roles
- Maintain 60fps performance with the added transition timing
- Preserve the existing content model and data flow

**Non-Goals:**
- No new screens, navigation, or data structure changes
- No changes to the swipe gesture mechanics or threshold
- No copy changes
- No animation that delays the user beyond 600ms total transition
- No dark mode or theme switching

## Decisions

**Top-to-bottom dissipation for outgoing card**
- *Rationale:* Smoke rises, so the card should feel like it's dissolving upward — opacity clearing from top to bottom gives the impression of something dissipating. This is the opposite of a slide, which feels mechanical.
- *Alternative considered:* Scale-down with fade — rejected because it feels like "closing" not "dissipating."

**2px singed-edge gradient for completion**
- *Rationale:* The existing card border system uses `heavyRule` (near-black) and `borderSoft` (warm neutral). A gradient at the top edge that transitions from ember warmth into the card surface reads as a burn mark — the paper was touched by heat. It's a border treatment, not an illustration.
- *Alternative considered:* Full ember border on completed cards — rejected because it over-commits and looks like a highlight, not a scar.

**Brand anchor as thin vertical stick in header**
- *Rationale:* The Home header already has a title and counter. Adding a thin vertical element alongside creates a natural logo-mark that also functions as progress (burn level = overall completion). It's both brand and function, which is the core incense design principle.
- *Alternative considered:* Separate logo illustration — rejected because it's decorative, not structural. The stick must carry information.

**400-600ms total transition budget**
- *Rationale:* 200ms feels instant (no ceremony). 800ms feels slow (delays the user). 400-600ms is a deliberate beat — enough to register that something happened, not enough to frustrate. Reduced motion users get an instant transition (0ms).

## Risks / Trade-offs

- **[Risk]** Ritual pause between cards may feel slow on repeated use → *Mitigation:* The pause is 400-600ms total including the fade. After the first 2-3 cards, users anticipate the rhythm. Reduced motion setting eliminates the pause entirely.
- **[Risk]** Brand anchor adds visual complexity to the already dense Home header → *Mitigation:* The stick is 3-4dp wide and sits in existing padding. It replaces nothing but adds progress information. The existing header counter ("00/02") can be simplified if the stick communicates progress.
- **[Risk]** Singed edge on completed cards may look like a rendering bug on some devices → *Mitigation:* Use a stable `linearGradient` implementation, tested on both iOS and Android. The gradient is only 2px tall — half the height of a hairline — so it reads as intentional at normal viewing distance.

## Implementation Plan

### Theme Token Additions (`src/theme/tokens.ts`)

Extend the ash family from Phase 1:
```
ritualPause: '#F5F0E8'      — slightly dimmer canvas during transition
emberSoft: '#C4A06B'        — low-intensity ember for secondary warmth
ashCool: '#A09A94'          — cold neutral for inactive/pending states
paperSinged: '#E8DDD0'      — warm paper edge for completion borders
```

### RitualTransition Wrapper (`src/components/RitualTransition.tsx`)

A React Native animated wrapper for card transitions:
- Props: `children`, `isActive`, `direction` ('out' | 'in'), `duration`
- Outgoing: opacity gradient clearing top-to-bottom, 200-300ms, ease-out-quart
- Incoming: opacity 0→1, no translation, 200-300ms, ease-out-quad
- Respects reduced motion: instant swap (0ms)

### IncenseStick Brand Anchor Variant

Extend existing `IncenseStick` component:
- New prop: `variant: 'card' | 'brand'`
- `brand` variant: shorter height (matching header height), positioned alongside title
- Burn level shows overall deck completion ratio
- Ember at the tip always glows faintly (even at 0% progress — incense is lit)

### Home Screen Integration (`src/screens/HomeScreen.tsx`)

- Add `IncenseStick variant="brand"` to header, left of title
- Add singed-edge top gradient to completed deck cards
- Singed edge: 2px `linearGradient` from `COLORS.ember` (opacity 0.6) to `COLORS.surface`

### Card Screen Integration (`src/screens/CardScreen.tsx`)

- Wrap card content in `RitualTransition`
- Replace instant `goToNext` with: activate outgoing transition → 400-600ms hold → swap card content → activate incoming transition
- Outgoing fade: opacity mask clearing top to bottom
- Incoming: simple opacity fade-in from 0