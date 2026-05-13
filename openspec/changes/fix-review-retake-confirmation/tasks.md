## 1. OpenSpec Artifacts

- [ ] 1.1 Document the retake-confirmation reliability problem and scope in `proposal.md`
- [ ] 1.2 Capture the in-screen confirmation approach and constraints in `design.md`
- [ ] 1.3 Update the `review-summary` delta spec with the visible cross-platform confirmation requirement

## 2. Review Retake Implementation

- [ ] 2.1 Replace the review-screen native-alert-only retake confirmation with local confirmation state in `ReviewScreen`
- [ ] 2.2 Render visible `Cancelar` and `Refazer` actions that preserve the existing archive/reset and cancel outcomes
- [ ] 2.3 Preserve current error handling and home navigation after confirmed retake

## 3. Verification

- [ ] 3.1 Update the critical-path tests to validate the visible confirmation flow instead of mocking `Alert.alert(...)`
- [ ] 3.2 Run the targeted screen-flow and storage test suites for the GapAssessment app
