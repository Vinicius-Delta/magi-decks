## 1. Card Content And Layout

- [x] 1.1 Update the targeted Portfolio card copy in `GapAssessment/src/data/decks/portfolio.ts` to the shorter Phase 2 structure that supports a fixed, non-scroll card layout
- [x] 1.2 Refactor `GapAssessment/src/screens/CardScreen.tsx` to replace the internal card `ScrollView` with a fixed content layout that keeps all card content above the detached response buttons
- [x] 1.3 Simplify the card interior styling in `GapAssessment/src/screens/CardScreen.tsx` by removing the title divider and extra boxed section chrome while preserving one subtle divider before the evidence list

## 2. Progress And Presentation

- [x] 2.1 Add explicit `NN/TT` progress text to the `CardScreen` header while keeping the segmented progress bar unchanged
- [x] 2.2 Render the compact evidence list from the existing card data fields so the card keeps the stacked-card feel without reintroducing nested scrolling

## 3. Verification

- [x] 3.1 Update `GapAssessment/src/screens/__tests__/criticalPath.test.tsx` to assert the new progress text and revised compact card content
- [x] 3.2 Run the relevant screen tests and confirm the assessment flow still advances correctly with buttons and swipe interactions
