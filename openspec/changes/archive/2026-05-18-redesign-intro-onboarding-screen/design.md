## Context

The current navigator starts at Home and has no dedicated onboarding route. Product direction now requires a mandatory first-launch onboarding that explains the app before users reach Home. The onboarding must stay static, short, and aligned with the product's tactical non-coaching tone.

## Goals / Non-Goals

**Goals:**
- Show onboarding before Home on first launch
- Keep onboarding minimal with exactly two static screens
- Preserve fast path to activation (`tap a deck`) after completion
- Support reopening onboarding from Home
- Support resetting onboarding state from Home

**Non-Goals:**
- Interactive onboarding tasks or personalization
- New onboarding analytics events
- Copy localization beyond Brazilian Portuguese in this change
- Any changes to deck/review assessment logic

## Assumptions

- "Mandatory" applies to first launch only; after completion, users continue entering through Home unless they manually reset onboarding.
- The reset action clears only onboarding completion state and does not reset deck progress.
- Onboarding content remains static app copy (no remote config/CMS dependency).

## Decisions

**Two-screen structure**
- *Rationale:* Two screens are enough to explain value and flow without delaying first use.
- *Alternative considered:* One screen (too compressed) and three screens (adds friction for a mandatory gate).

**First-launch gating before Home**
- *Rationale:* Guarantees first-time context before any deck decision.
- *Alternative considered:* Home coachmark/overlay, rejected because requirement is explicitly "before Home."

**Back navigation allowed inside onboarding**
- *Rationale:* Supports user control without adding complexity.

**Completion CTA label fixed as `Começar diagnóstico`**
- *Rationale:* Action-oriented language consistent with product purpose and the desired activation.

**Home overflow menu ownership**
- *Rationale:* `Rever onboarding` and `Reset onboarding` belong in a low-frequency overflow area rather than primary Home surface.

## Risks / Trade-offs

- **[Risk]** Mandatory onboarding can increase early drop-off.
  - *Mitigation:* Keep copy short, static, and limited to two screens.
- **[Risk]** Reset action could be confused with assessment reset.
  - *Mitigation:* Use explicit menu copy indicating only onboarding is reset.
- **[Trade-off]** No onboarding analytics means less direct measurement of onboarding completion behavior.
  - *Accepted:* Requirement explicitly excludes new analytics.
