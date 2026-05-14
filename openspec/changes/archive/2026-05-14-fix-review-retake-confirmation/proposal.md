## Why

The review screen already exposes a `Refazer avaliação` action, but the current confirmation step depends on `Alert.alert(...)` and can fail to appear reliably across supported platforms. When that happens, the retake action looks broken even though the underlying archive-and-reset storage flow is correct.

## What Changes

- Replace the review-screen retake confirmation's native-alert-only behavior with a visible in-screen confirmation flow owned by `ReviewScreen`.
- Preserve the existing destructive result after confirmation: archive the completed result, reset the current deck state, and return the user to the home screen.
- Preserve the existing cancel behavior: leave the saved result unchanged and keep the current review summary visible.
- Keep storage functions, route params, deck semantics, and completed-deck home behavior unchanged.
- Update the critical-path tests so they validate the confirmation UI directly instead of mocking the native alert.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `review-summary`: The retake action must present a visible confirmation flow that works reliably across supported platforms before archiving and resetting a completed deck.

## Impact

- `GapAssessment/src/screens/ReviewScreen.tsx` - retake confirmation UI and confirmed retake flow
- `GapAssessment/src/screens/__tests__/criticalPath.test.tsx` - confirmation-path assertions for retake and cancel behavior
- `openspec/specs/review-summary/spec.md` - clarified confirmation requirement behavior for review-owned retake
