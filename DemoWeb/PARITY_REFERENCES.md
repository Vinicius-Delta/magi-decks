# Full-App Parity References

This demo mirrors the production MAGI Decks app by copying the same token values, deck tints, layout proportions, motion restraint, and Sonic Feedback rules into a separate web-only app.

## Design system sources

- `DESIGN.md`
- `DESIGN.json`
- `GapAssessment/src/theme/tokens.ts`
- `GapAssessment/src/theme/deckThemes.ts`

## Shared production UI references

- `GapAssessment/src/components/ui/AppButton.tsx`
- `GapAssessment/src/components/ui/ScreenHeader.tsx`
- `GapAssessment/src/components/ui/index.ts`
- `GapAssessment/src/components/review/ReviewChecklistAccordionItem.tsx`

## Production screen references

- `GapAssessment/src/screens/HomeScreen.tsx`
- `GapAssessment/src/screens/CardScreen.tsx`
- `GapAssessment/src/screens/ReviewScreen.tsx`
- `GapAssessment/src/screens/ImprovementCollectionScreen.tsx`
- `GapAssessment/src/theme/layout.ts`

## Sonic Feedback references

- `docs/sonic-feedback-handoff.md`
- Active demo cue mapping:
  - `deck-start` -> `sound/1_Home/switch-tick.wav`
  - `deck-complete` -> `sound/deck-complete.wav`
  - `ritual-reveal` -> `sound/4_Entry_Ritual/ritual-reveal.wav`
  - `focus-complete` -> inventoried for parity only; not used in the demo flow

## Copied local assets for DemoWeb

- `DemoWeb/public/fonts/WorkSans_400Regular.ttf`
- `DemoWeb/public/fonts/WorkSans_500Medium.ttf`
- `DemoWeb/public/fonts/WorkSans_600SemiBold.ttf`
- `DemoWeb/public/fonts/WorkSans_700Bold.ttf`
- `DemoWeb/public/sound/switch-tick.wav`
- `DemoWeb/public/sound/deck-complete.wav`
- `DemoWeb/public/sound/ritual-reveal.wav`

