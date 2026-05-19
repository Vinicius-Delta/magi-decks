## Context

The app currently treats `dica` and `resumoDica` as separate card fields. `dica` is used on the card screen, while `resumoDica` is used in the collapsed review list. The content itself is duplicated across those fields, which creates maintenance overhead and a chance for the two versions to drift.

## Goals / Non-Goals

**Goals:**
- Keep only one authored guidance field per card.
- Make `dica` the canonical source for both assessment and review surfaces.
- Remove the need to keep a separate `resumoDica` value in deck source files and generated data.

**Non-Goals:**
- Redesign the review screen layout.
- Change the wording strategy for existing deck copy beyond removing duplication.
- Introduce a computed summary field or content pipeline abstraction beyond the minimal schema change.

## Decisions

- **Use `dica` as the only authored guidance field.**
  - Rationale: This eliminates duplicate content without changing the meaning of the guidance shown to users.
  - Alternative considered: Keep both fields but auto-fill `resumoDica` from `dica`. Rejected because it preserves the duplicated schema and still invites drift.

- **Reuse `dica` in the review list preview.**
  - Rationale: The review screen can consume the same source of truth as the card screen, so content only needs to be edited once.
  - Alternative considered: Derive a separate short summary at build time. Rejected because it adds another transformation layer and a second representation of the same guidance.

- **Update generation and validation at the source.**
  - Rationale: Removing `resumoDica` from the generator and types prevents the old field from surviving through runtime data.
  - Alternative considered: Leave generated data unchanged and translate in the UI. Rejected because the schema would still be split and the duplication would remain in content files.

## Risks / Trade-offs

- [Risk] Review previews may show longer text than the old `resumoDica` copy. → Mitigation: keep the existing collapsed review layout so the UI controls how much of `dica` is visible.
- [Risk] Existing deck source files must all be updated together. → Mitigation: regenerate deck data in one pass and adjust tests alongside the schema change.
- [Risk] Any stale references to `resumoDica` could break generation or review rendering. → Mitigation: update validation, types, and test coverage before removing the field from content.

## Migration Plan

1. Remove `resumoDica` from the card type and deck generator validation.
2. Update all deck source files to keep only `dica` as the authored guidance text.
3. Change the review screen to read the collapsed preview from `dica`.
4. Regenerate the built deck data and update tests to match the simplified schema.
5. Verify card assessment and review flows still render the same guidance content in the expected places.

## Open Questions

- None. The data model and UI change are intentionally narrow.
