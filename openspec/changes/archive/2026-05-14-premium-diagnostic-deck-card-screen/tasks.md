## 1. Card Layout Rebalance

- [x] 1.1 Update `GapAssessment/src/screens/CardScreen.tsx` so the active card uses a reduced visual height that removes the large empty lower area without introducing internal scrolling
- [x] 1.2 Adjust the card's internal padding and gaps so the label, affirmation, and supporting paragraph feel vertically balanced, including approximately 24px top padding and reduced empty space below the paragraph
- [x] 1.3 Keep the existing compact-affirmation fallback for long titles while verifying the unchanged card copy still fits the refined fixed-card layout

## 2. Header, Stack, And Button Presentation

- [x] 2.1 Refine the header spacing in `GapAssessment/src/screens/CardScreen.tsx` so the back arrow, centered title, progress number, and segmented progress bar keep their positions with more breathing room between the header row and progress bar
- [x] 2.2 Update the segmented progress styling so inactive segments are slightly more visible while staying subtle
- [x] 2.3 Soften the stacked-card metaphor to exactly two decorative back cards with thinner borders, softer shadows, and quieter offsets
- [x] 2.4 Move the detached response buttons closer to the deck, preserve a 12px gap between them, keep their height in the 52-56px range, and mute the green `Está claro` treatment so both responses feel balanced

## 3. Verification

- [x] 3.1 Review the final `CardScreen` implementation to confirm every visible string remains exactly unchanged, including `CARTAO 02`, the affirmation, the supporting paragraph, and both button labels
- [x] 3.2 Update any affected screen tests in `GapAssessment/src/screens/__tests__/criticalPath.test.tsx` if presentation assertions need to reflect the refined stacked deck and balanced button layout
- [x] 3.3 Run the relevant card-screen verification and confirm the diagnostic flow still works with both buttons, swipe gestures, and reduced-motion behavior
