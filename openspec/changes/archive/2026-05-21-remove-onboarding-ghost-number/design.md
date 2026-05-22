## Context

The onboarding screen in `GapAssessment/src/screens/OnboardingScreen.tsx` renders a large decorative step number inside the active card. The rest of the screen already communicates step progression through the card copy, the button labels, and the existing two-step flow.

This change is limited to a single screen and does not introduce new data, navigation, or storage behavior.

## Goals / Non-Goals

**Goals:**
- Remove the decorative ghost number from the onboarding card.
- Keep the current onboarding flow, copy, gesture handling, and completion behavior unchanged.
- Preserve the existing first-run and review entry paths.

**Non-Goals:**
- Do not redesign the onboarding layout beyond removing the ghost number.
- Do not change onboarding copy, navigation destinations, or storage semantics.
- Do not introduce new configuration or feature flags.

## Decisions

- Remove the ghost number render and its style directly from the screen instead of hiding it behind a conditional.
  - Rationale: this is the smallest change and avoids leaving unused UI code in place.
  - Alternative considered: keep the element and set it to transparent or zero opacity. Rejected because it adds complexity without user value.
- Keep the step index as internal screen state.
  - Rationale: the onboarding flow still needs step order for navigation, but the order does not need a decorative numeric treatment.
  - Alternative considered: replace the step index with a separate progress indicator. Rejected because the request only asks to remove the ghost number.
- Leave the flow and persistence logic untouched.
  - Rationale: the change is visual, and the current routing plus `markOnboardingSeen()` behavior already works.
  - Alternative considered: refactor onboarding state while touching the screen. Rejected as unnecessary scope.

## Risks / Trade-offs

- [Risk] Removing the large numeral may make the step feel slightly less explicit on first glance.
  - [Mitigation] Keep the existing step copy and action labels unchanged so the user still understands the flow.
- [Risk] Tests may still reference the decorative number or its layout.
  - [Mitigation] Update only the onboarding assertions that depend on the removed element.

## Migration Plan

No migration is required. Update the onboarding screen and any directly affected tests, then verify the first-run and review entry flows still complete normally.

## Open Questions

None.
