## Why

Gap Assessment's visual identity is "Utilitário E-Ink Tático" — a monochrome paper-and-ink instrument. It works, but it lacks an embodied sense of progress and atmosphere. The assessment feels like a form being filled in, not a ritual being conducted. The incense motif transforms progress, state, and texture into something felt, not just read: an incense stick burns down as you answer cards, embers glow warm or cool to confirm state, and structured smoke rises behind the home screen. This is a co-equal design pillar reinvention, not a garnish.

## What Changes

- **Incense Stick Progress**: Replace the current counter-only position indicator on CardScreen with a vertical burn-down element along the left content margin. Three zones — burnt (above), ember (current position with warm amber glow), unburnt (below). Ember transitions smoothly as cards are answered.
- **Ember Glow State**: Replace flat `successFill` / `warningFill` fills with warm/cool atmospheric expressions across all screens. "Já fiz" glows warm like a burning incense tip. "Preciso melhorar" rests cool like ash. Applied to swipe overlays, review item borders, and progress indicators.
- **Smoke Dither Evolution**: Replace the removed DitherBackground (triangle scatter) with organized vertical columns of dots that rise and dissolve toward the top of the Home screen viewport. Not random — structured noise that reads as incense smoke rising.

## Capabilities

### New Capabilities
- `incense-progress`: Vertical burn-down progress indicator showing card position as an incense stick — burnt above, ember at current position, unburnt below. Read-only, animated transitions.
- `ember-state`: Warm/cool state expression system that replaces flat color fills with atmospheric warmth (ember) or coolness (ash). Used across all screens for completion, verification, and gap states.
- `smoke-texture`: Structured dither background with vertical column organization, rising directionality, and existing breath-cycle animation. Replaces the removed random-triangle DitherBackground.

### Modified Capabilities
- `deck-assessment`: Card screen gains incense stick progress alongside card content. Swipe feedback gains ember/ash glow expressions.

## Impact

- Touches 3 files directly: `HomeScreen.tsx`, `CardScreen.tsx`, `ReviewScreen.tsx`
- Adds 2 new components: `IncenseStick` (progress), `SmokeBackground` (replacement dither)
- Updates theme tokens in `tokens.ts` with ember/ash family
- Removes the now-unused `DitherBackground.tsx` component file (already removed from HomeScreen)
- No data or storage changes — all visual/atmospheric