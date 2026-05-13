## Context

`GapAssessment/src/screens/CardScreen.tsx` already expresses the product's warm paper, muted-green, and ink-heavy language well enough that a broader palette change would be unnecessary churn. The remaining roughness is local to card hierarchy and action emphasis: long affirmations can dominate the surface, the eyebrow-to-title rhythm is tight, the evidence list is more expansive than it needs to be, and the detached buttons give both answers too much equal visual weight.

This Phase 4 change stays inside the existing card screen and existing token system. It assumes the target answer labels are `Precisa melhorar` and `Está claro`, but the main goal is visual refinement rather than another copy pass.

## Goals / Non-Goals

**Goals:**

- Preserve the current beige, paper-burn, muted-green, and dark-ink system.
- Make long affirmations calmer by reducing title size only when they exceed three lines.
- Improve hierarchy by adding more separation between the eyebrow label and the affirmation.
- Make the evidence list feel compact and checklist-like without removing content.
- Differentiate answer states semantically so only the positive action is green-filled.
- Keep pressed and reduced-motion feedback subtle.

**Non-Goals:**

- Do not redesign the card layout, navigation flow, deck data, or storage behavior.
- Do not introduce a new animation concept, celebratory feedback, or app-wide motion system.
- Do not perform a new copy rewrite beyond the button labels already implied by this phase.
- Do not expand the theme token set unless a shared value is clearly reused outside this screen.

## Decisions

- **Adaptive affirmation sizing instead of a global title reduction.**
  The affirmation keeps its current large style by default. When React Native reports more than three rendered lines, the screen switches to a slightly smaller title style with corresponding line-height adjustment.
  Alternative considered: lowering all affirmation titles permanently. Rejected because it would make shorter prompts feel less intentional and would change more cards than necessary.

- **Hierarchy is improved with spacing, not new decoration.**
  The card eyebrow badge keeps its current treatment, but the vertical gap before the affirmation increases. The evidence area becomes tighter primarily through smaller inter-row spacing, lighter row padding, and tighter section rhythm before reducing text size.
  Alternative considered: adding new dividers, chips, or tinted panels. Rejected because it would increase visual activity instead of calming it.

- **Answer buttons use semantic emphasis, not equal-weight fills.**
  `Precisa melhorar` remains a neutral button with a thin, lighter border and dark text. `Está claro` is the only filled green action. Pressed feedback is limited to a small opacity shift and, when motion is allowed, an understated scale change.
  Alternative considered: keeping both buttons filled with different colors. Rejected because it overstates the negative action and makes the card footer feel louder than the content.

- **Reduced-motion behavior reuses the existing accessibility path.**
  The current reduced-motion detection in `CardScreen.tsx` remains the switch for calmer transitions. In that mode, response feedback stays instant or uses a simple fade only, with no spring-like or celebratory press animation.
  Alternative considered: separate reduced-motion rules only for button press feedback. Rejected because the user expectation applies to the full response interaction, not just the button surface.

- **Token changes stay optional and minimal.**
  If the lighter inactive border or pressed-state values are only used once, they stay as local constants in `CardScreen.tsx`. A token addition is justified only if the same calmer button semantics will be reused elsewhere.

## Risks / Trade-offs

- **[Risk]** Title resizing after text layout could cause a brief first-render shift.
  **Mitigation:** Keep the size delta small and limit the adjustment to a single fallback style rather than multiple responsive steps.

- **[Risk]** A denser evidence list could feel cramped on smaller devices.
  **Mitigation:** Tighten gaps and badge sizing before shrinking body text, and keep the list scrollable within the existing card surface.

- **[Risk]** A lighter inactive border could weaken affordance.
  **Mitigation:** Preserve dark text, keep the border visible against the paper background, and avoid dropping below the current 1px border weight.

- **[Risk]** This change overlaps conceptually with `tighten-diagnostic-card-copy`.
  **Mitigation:** Treat copy and visuals as separate concerns: this phase owns spacing, sizing, state styling, and motion tone; copy wording can land independently.

## Migration Plan

Implement the refinements in `CardScreen.tsx` first, keeping any new constants local unless reuse is obvious. Verify the card in both normal and reduced-motion modes, then adjust or add tests only where public labels or interaction behavior changed. No storage, route, or persisted-data migration is required, and rollback is limited to restoring the prior card styles.

## Open Questions

None. This design assumes the current visual language remains the baseline and that only the positive answer state should receive green filled emphasis.
