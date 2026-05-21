## 1. Spec the loading-state rule

- [x] 1.1 Add the `loading-states` capability spec describing the no-skeleton rule for navigational screens.
- [x] 1.2 Review the spec wording for any conflicts with existing deck and review requirements.

## 2. Remove skeleton surfaces

- [x] 2.1 Replace the Home loading placeholder with a neutral loading surface.
- [x] 2.2 Replace the Card loading placeholder with a neutral loading surface.
- [x] 2.3 Replace the Review loading placeholder with a neutral loading surface and remove any delayed skeleton reveal logic.
- [x] 2.4 Remove placeholder-only imports, timers, and stale state tied to skeleton rendering.

## 3. Clean up and verify

- [x] 3.1 Delete the shared `LoadingPlaceholder` component if no screens still reference it.
- [x] 3.2 Run typecheck and the onboarding flow test to confirm the transition path remains clean.
