## 1. Card palette design

- [x] 1.1 Define the softened per-deck CardScreen color mapping using the existing HomeScreen deck palette as the source
- [x] 1.2 Decide which CardScreen surfaces carry deck identity while keeping the main card paper-led and readable

## 2. CardScreen implementation

- [x] 2.1 Update `GapAssessment/src/screens/CardScreen.tsx` to apply the softened deck-specific treatment to the chosen card surfaces
- [x] 2.2 Keep detached response buttons and progress semantics on their current meaning-based colors

## 3. Verification

- [x] 3.1 Verify each deck renders its own softer CardScreen treatment without changing swipe or navigation behavior
- [x] 3.2 Run the relevant `GapAssessment` tests for CardScreen rendering and interaction behavior
