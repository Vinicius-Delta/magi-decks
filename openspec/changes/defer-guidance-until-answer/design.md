## Context

The current card screen presents the affirmation, the full tip, and the full step list before the user answers. That increases pre-answer reading load and turns the assessment into a coached exercise instead of a quick diagnostic.

The product's value comes from fast, honest self-assessment. This change needs to preserve the existing input model, storage, and review summary while shifting the timing of when detailed guidance appears.

## Goals / Non-Goals

**Goals:**
- Make the unanswered card an answer-first surface centered on the affirmation.
- Remove full dica and passos from the unanswered card state.
- Preserve swipe and button responses with no storage-model change.
- Keep full guidance available later for flagged items through the review flow.

**Non-Goals:**
- Rewriting deck content.
- Adding AI-generated or dynamic follow-up guidance.
- Introducing a new mid-card modal or separate post-answer tutorial screen.

## Decisions

- **Use a single unanswered-card state with affirmation only**
  - Rationale: The simplest way to restore the assessment signal is to keep the unanswered card focused on the claim being evaluated, not the help content.
  - Alternative considered: Show a collapsed preview of the tip before answering. Rejected because even partial coaching still changes the nature of the decision.

- **Keep the response flow immediate**
  - Rationale: After the user answers, the app should continue to the next card using the existing swipe/button flow. This avoids adding a second sub-step to every card.
  - Alternative considered: Reveal guidance inline after each answer and require an extra "continue" tap. Rejected because it slows the deck and adds more interaction state.

- **Use review summary as the canonical full-guidance surface**
  - Rationale: The review screen already holds expandable dica and passos for flagged items. Keeping detailed guidance there preserves educational value without contaminating the pre-answer moment.
  - Alternative considered: Duplicate the full guidance in both the unanswered card and review. Rejected because it maintains the current problem.

## Risks / Trade-offs

- **[Risk]** Users who mark "Preciso melhorar" will not see the remediation steps until review.
  - *Mitigation:* Preserve quick navigation to review at deck completion and keep the review details fully expandable.

- **[Risk]** The card may feel too sparse once the guidance is removed.
  - *Mitigation:* Use deck context, progress, and the affirmation hierarchy to maintain orientation without reintroducing coaching text.
