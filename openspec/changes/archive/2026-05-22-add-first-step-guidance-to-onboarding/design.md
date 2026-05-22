## Context

`GapAssessment/src/screens/OnboardingScreen.tsx` already renders a two-step static onboarding flow with card-style content, swipe navigation, and a final CTA. The same first-step instruction copy currently exists on `GapAssessment/src/screens/CardScreen.tsx`, but users only see it after they have already entered the diagnostic flow.

## Goals / Non-Goals

**Goals:**
- Surface the first-step instruction during onboarding so users learn the interaction pattern earlier.
- Keep the exact guidance wording aligned with the card-screen copy.
- Avoid changing onboarding progression, persistence, or deck-assessment behavior.

**Non-Goals:**
- No changes to the deck screen logic, swipe handling, or answer recording.
- No new onboarding steps or navigation paths.
- No broader copy rewrite beyond the shared instruction.

## Decisions

- Place the guidance in the first onboarding step rather than the second.
  - Rationale: the first step is the earliest point where the app can set expectations before the user reaches the deck.
  - Alternative considered: show it on the second onboarding screen near the CTA. Rejected because it would arrive too late to help with the first interaction.

- Reuse the existing guidance wording instead of inventing a new onboarding-specific message.
  - Rationale: the current card-screen copy already matches the interaction model and avoids adding a second phrasing for the same behavior.
  - Alternative considered: rewrite the instruction for onboarding tone. Rejected because the request is to add the same instruction, not to restyle it.

- Keep the change local to `OnboardingScreen.tsx`.
  - Rationale: this is a content and presentation update, so it should not require navigation or storage changes.
  - Alternative considered: extract shared copy into a separate constant or shared module. Rejected as unnecessary for a single duplicated message.

## Risks / Trade-offs

- [Copy drift] → If the card-screen instruction changes later, onboarding could become inconsistent unless both copies are updated together.
- [Layout crowding] → Adding another text block to the first onboarding step may tighten spacing on smaller screens; keep the existing layout structure and only adjust spacing if the added copy wraps poorly.
