## Context

`CardScreen` currently presents the assessment content inside a nested `ScrollView`, with a divider below the main prompt and separate boxed sections for supporting text and steps. The header shows deck name plus segmented progress, but no explicit text progress indicator. The requested Phase 2 direction keeps the existing deck flow, gestures, detached buttons, and stacked-card depth, while making the card feel lighter and faster to scan.

## Goals / Non-Goals

**Goals:**

- Remove internal scrolling from the active assessment card so the content sits fully above the detached action buttons.
- Add explicit progress text in the header without removing the segmented progress bar.
- Simplify the card interior so spacing carries most of the separation and only one subtle divider remains before the evidence list.
- Preserve the current deck schema, navigation, persistence, gestures, and stacked-card depth treatment.

**Non-Goals:**

- Do not redesign `HomeScreen` or `ReviewScreen` in this change.
- Do not introduce a new content schema, API, dependency, or navigation route.
- Do not remove the segmented progress bar, detached buttons, or decorative stacked-card layers.
- Do not broaden the copy rewrite beyond the compact card content needed to support the non-scroll layout.

## Decisions

- **Keep the existing card data model and refine presentation instead of adding new fields.** The current deck cards already provide `affirmacao`, `dica`, and `passos`. Phase 2 should map those values into a more compact hierarchy rather than introducing a new `evidencias` structure. This keeps the change surgical and avoids touching persistence or review behavior.
- **Use fixed card content instead of a nested `ScrollView`.** The card body should become a regular layout container so the assessment feels like one decision surface, not a document viewport. This is viable because the phase also shortens the visible copy and evidence list.
- **Constrain the compact layout through copy shape, not runtime measurement logic.** Instead of adding conditional truncation or dynamic resizing, update the relevant card copy to a shorter prompt, one supporting paragraph, and a concise evidence list. This is simpler and more predictable than height-based layout branches.
- **Add progress text on the header row as the explicit status signal.** The header should show deck title on the left and `NN/TT` progress text on the right, with the segmented bar remaining below. This preserves the existing visual rhythm while removing ambiguity about current progress.
- **Replace multiple internal dividers with spacing-led grouping.** Remove the divider directly below the main prompt and flatten the boxed section treatment. Keep the outer card border, stacked-card effect, and at most one subtle divider before the evidence section so the card reads as premium rather than form-like.

## Risks / Trade-offs

- **Future copy may grow and reintroduce overflow** -> Mitigation: keep the compact-content rule in the spec and adjust the targeted card copy as part of this change.
- **Simpler grouping may reduce section clarity** -> Mitigation: preserve uppercase section labeling for the evidence area and keep one subtle divider before it.
- **Progress text can crowd small headers** -> Mitigation: use a compact `NN/TT` format and keep the segmented bar on its own line.
- **Presentation-only remapping can hide content assumptions** -> Mitigation: keep the change scoped to cards whose copy is tightened for the fixed layout, rather than adding generic truncation behavior.

## Migration Plan

No data migration is required. Implementation can update `CardScreen` layout and the targeted deck copy in place, then refresh critical-path tests that assert progress text and visible card content. Rollback is limited to restoring the previous card layout and copy because storage, routes, and answer semantics do not change.

## Open Questions

None. This proposal assumes the segmented progress bar stays, the stacked-card effect remains visible, and the compact evidence list can be derived from existing card content without adding new schema fields.
