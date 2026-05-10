## Why

Phase 1 (incense-motif-phase1-vital) lands the three highest-impact incense motifs: burn-down progress, ember state, and structured smoke texture. Phase 2 completes the reinvention by adding ritual pacing between cards, expanding the color system with named semantic roles, marking completed decks with burn-signature borders, and anchoring the home screen with a vertical brand element. These four motifs transform the assessment from a form-filling exercise into a deliberate ceremony — each card transition carries weight, each completion leaves a mark, and the home screen communicates identity at a glance.

## What Changes

- **Ritual Pause Transitions**: Between card answers, add a deliberate 400-600ms hold where the outgoing card fades like dissipating smoke (opacity gradient, top-to-bottom) and the incoming card appears from stillness. No slide, no bounce — a beat of reflection before the next question.
- **Ash Palette Token Expansion**: Formalize the color naming with semantic roles that extend beyond the three Phase 1 tokens. Add named tokens for ritual-specific states: `ritualPause` (background during transition), `emberSoft` (low-intensity warmth for secondary elements), `ashCool` (cold neutral for inactive states), and `paperSinged` (warm paper edge for completion borders).
- **Burn-Mark Completion**: Completed deck cards on HomeScreen get a singed top edge — a 2px gradient band at the card's top border that fades from `ember` opacity into the card surface. Structural, not illustrated: "this has been through the fire."
- **Home Brand Anchor**: A thin vertical incense stick runs alongside the "Baltazar" title block on the Home screen header. Its tip glows faintly amber. Below it, the completion counters sit. The stick is both logo and function — it shows overall completion as burn level while anchoring the incense identity.

## Capabilities

### New Capabilities
- `ritual-transition`: Deliberate card-to-card pause with directional fade. The outgoing card dissolves top-to-bottom (smoke dissipation). The incoming card appears from opacity 0 with no translation. Duration 400-600ms. Override-able for power users who disable animations.
- `burn-completion`: Visual signature on completed deck cards — a 2px singed-edge gradient at the top border, transitioning from ember warmth to card surface. Carries semantic meaning ("this assessment burned completely") while remaining a border treatment.
- `brand-anchor`: Thin vertical incense stick element in the Home screen header, serving dual purpose as brand mark and overall progress indicator (burn level = percentage of decks completed).

### Modified Capabilities
- `incense-progress` (from Phase 1): Extended with brand-anchor variant for Home screen header context
- `deck-assessment`: Card transition gains ritual pause timing, replacing the current instant card-flip

## Impact

- Touches 3 screen files: `HomeScreen.tsx` (brand anchor + burn completion), `CardScreen.tsx` (ritual transitions)
- Adds 1 new component: `RitualTransition` (card transition wrapper)
- Updates theme tokens in `tokens.ts` with expanded ash family
- Updates existing `IncenseStick` component with brand-anchor variant
- No data or storage changes