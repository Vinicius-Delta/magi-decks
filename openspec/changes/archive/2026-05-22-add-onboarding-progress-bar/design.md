## Context

`GapAssessment/src/screens/OnboardingScreen.tsx` currently uses a card-style layout, swipe navigation, and a two-step flow, but it does not visually show the user's position in the sequence. `CardScreen` already uses a segmented progress bar that matches the app's muted, tactical visual language, so reusing that treatment keeps the onboarding and diagnostic flows visually consistent.

## Goals / Non-Goals

**Goals:**
- Add a visible progress indicator to the onboarding flow.
- Match the segmented style already used on `CardScreen`.
- Keep onboarding copy, navigation, persistence, and completion behavior unchanged.

**Non-Goals:**
- Redesign the onboarding layout beyond the new progress bar.
- Change onboarding step content, labels, or destinations.
- Add new onboarding state or analytics.

## Decisions

- Use the same segmented progress pattern as `CardScreen`.
  - Rationale: the user already sees this language during the diagnostic flow, so it feels familiar and consistent.
  - Alternative considered: a numeric counter or pill indicator. Rejected because it would introduce a second progress vocabulary for the same app.
- Render the progress indicator in the onboarding header area, above the card stack.
  - Rationale: it gives orientation before the user starts reading the card copy and keeps the indicator out of the content body.
  - Alternative considered: place it inside the card. Rejected because it would compete with the onboarding message hierarchy.
- Drive the active segment from the existing `stepIndex` and `STEPS.length`.
  - Rationale: this avoids new state and keeps the indicator purely derived from the current onboarding step.

## Risks / Trade-offs

- [Risk] The extra header element could tighten vertical spacing on smaller screens.
  - Mitigation: reuse the existing header spacing and keep the indicator compact like `CardScreen`.
- [Risk] The onboarding screen could feel slightly more "tracked" than before.
  - Mitigation: keep the bar quiet and functional, matching the existing diagnostic progress language instead of adding new decoration.

