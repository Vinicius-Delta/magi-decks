## 1. OpenSpec Artifacts

- [x] 1.1 Document the review ghost-number removal scope and constraints in `proposal.md`
- [x] 1.2 Capture the minimal UI decision and non-goals in `design.md`
- [x] 1.3 Update the `review-summary` delta spec to remove the in-card ghost-number requirement

## 2. Review Screen Implementation

- [x] 2.1 Remove the ghosted item-number render from `GapAssessment/src/screens/ReviewScreen.tsx`
- [x] 2.2 Remove the now-unused ghost-number style from `ReviewScreen`

## 3. Verification

- [x] 3.1 Add or update a review-flow assertion that the standalone ghost number is no longer rendered
- [x] 3.2 Run the targeted review-screen test coverage for the GapAssessment app
