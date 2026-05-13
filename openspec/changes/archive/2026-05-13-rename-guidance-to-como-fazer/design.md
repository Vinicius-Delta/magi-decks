## Context

`CardScreen` currently renders the current card's affirmation, `dica`, and a lower `EVIDENCIAS` section built from `passos`. The card should keep the short supporting `dica`, while the actionable steps belong in the review summary after a user finishes the assessment and flags items for work.

`ReviewScreen` already expands flagged cards to show `DICA COMPLETA` and `PASSOS`. This change does not need a new data model because the existing card fields (`dica`, `passos`, and `resumoDica`) already carry the content that should remain available in review.

## Goals / Non-Goals

**Goals:**

- Keep the card decision surface focused on the affirmation, supporting `dica`, and answer actions.
- Remove the evidence/passos block from `CardScreen`.
- Keep flagged-item action steps available only in the review flow.
- Rename the expanded review guidance label to `Como fazer`.

**Non-Goals:**

- Do not change deck data, storage, answer semantics, navigation, or completion rules.
- Do not rewrite review filtering or retake behavior.
- Do not introduce new content fields for evidence, instructions, or examples.
- Do not redesign the broader card stack, header, or button system.

## Decisions

- **Remove only the on-card evidence/passos block.**
  - Rationale: The short `dica` helps the user understand the criterion before answering, while `passos` are the actionable follow-up content that should wait for review.
  - Alternative considered: Remove both `dica` and `passos` from `CardScreen`. Rejected because the clarified requirement is to keep `dica` on the card.

- **Reuse existing `dica` and `passos` content in review.**
  - Rationale: The current deck model already has the needed text, and the review screen already exposes it for flagged cards.
  - Alternative considered: Add a new `comoFazer` field. Rejected as unnecessary scope and migration work for a label/presentation change.

- **Use one action-oriented review steps label.**
  - Rationale: `Como fazer` is clearer than `PASSOS` when the user is returning to act on flagged items.
  - Alternative considered: Rename `DICA COMPLETA` to `Como fazer`. Rejected because `dica` remains visible earlier on the card; the review-only section being renamed is the steps/evidence area.

## Risks / Trade-offs

- **[Risk]** Keeping `dica` while removing `passos` may still make some cards feel text-heavy.
  - **Mitigation:** Keep the implementation limited to the section removal and preserve existing typography unless spacing must be rebalanced.

- **[Risk]** Existing visual spacing may feel sparse after removing the lower evidence block.
  - **Mitigation:** Rebalance only the affected card body spacing and remove styles made unused by this change.

- **[Risk]** Tests or snapshots may still look for `EVIDENCIAS`, `DICA COMPLETA`, or `PASSOS`.
  - **Mitigation:** Update targeted assertions to verify the card omits deferred guidance and review expansion shows `Como fazer`.

## Migration Plan

No data migration is required. Rollout is limited to screen presentation and tests. Rollback restores the prior `CardScreen` evidence block and review section labels.

## Open Questions

- None.
