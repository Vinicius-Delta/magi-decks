## 1. Refine card hierarchy

- [x] 1.1 Update `GapAssessment/src/screens/CardScreen.tsx` so the affirmation title falls back to a slightly smaller style only when it wraps beyond three lines.
- [x] 1.2 Increase the spacing between the card eyebrow label and the affirmation while preserving the current paper-and-ink layout.
- [x] 1.3 Tighten the evidence section rhythm by reducing list spacing and badge/padding density without removing any evidence content.

## 2. Refine answer button states

- [x] 2.1 Restyle the detached `Precisa melhorar` action as a neutral button with a thinner, lighter border and dark text.
- [x] 2.2 Keep `Está claro` as the only green-filled primary action and ensure its text remains high-contrast.
- [x] 2.3 Adjust pressed feedback so button interaction uses only a subtle opacity or small scale response, with no celebratory animation.
- [x] 2.4 Ensure reduced-motion mode uses instant updates or simple fades only for card response feedback.

## 3. Verify calmer behavior

- [x] 3.1 Verify the card still reads well on short and long affirmations across mobile and web layouts.
- [x] 3.2 Verify both answer actions remain accessible, visually distinct, and semantically consistent with the updated labels.
- [x] 3.3 Add or update tests only where public interaction behavior changed, then run the relevant test coverage for the card flow.
