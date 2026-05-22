## Context

`GapAssessment/src/screens/OnboardingScreen.tsx` already has a two-step onboarding flow with a secondary action that is disabled on the first step because `canGoBack` is false. The request is to replace that dead-end control with a real `Pular tutorial` action so users can leave onboarding intentionally instead of seeing a disabled button.

## Goals / Non-Goals

**Goals:**
- Replace the disabled first-step back control with an enabled skip action.
- Keep the rest of the onboarding flow and step progression unchanged.
- Preserve the current mode-specific exit behavior so first-run completion and review-mode exit still land in the right place.

**Non-Goals:**
- No redesign of the onboarding layout.
- No new onboarding steps or copy rewrite beyond the button label.
- No changes to storage format or navigation structure.

## Decisions

- Reuse the existing onboarding completion flow instead of creating a separate exit path.
  - Rationale: the screen already has the right branching for first-run versus review mode, so the skip action should share that logic and avoid drift.
  - Alternative considered: add a standalone `skip` navigation branch. Rejected because it would duplicate completion behavior and make future changes easier to desynchronize.

- Change only the first-step secondary action, not the whole button row.
  - Rationale: the user asked to replace the disabled `Voltar` state, not the back behavior on later steps.
  - Alternative considered: rename `Voltar` to `Pular tutorial` everywhere. Rejected because later steps still need the back action.

- Keep the implementation local to `OnboardingScreen.tsx`.
  - Rationale: this is a small UI and flow change, so introducing shared helpers or new navigation plumbing would add complexity without benefit.
  - Alternative considered: extract onboarding exit logic into a shared utility. Rejected as unnecessary for this scope.

## Risks / Trade-offs

- [Mode confusion] → If the skip button ignores onboarding mode, review-mode users could end up on the wrong screen; mitigate by reusing the existing mode-aware completion path.
- [Copy/layout fit] → The new label is longer than `Voltar`, so the secondary button may need a small spacing adjustment on narrow screens; keep the current button style unless wrapping becomes a problem.
