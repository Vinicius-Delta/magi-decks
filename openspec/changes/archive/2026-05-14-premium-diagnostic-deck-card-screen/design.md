## Context

`CardScreen` already delivers the correct product flow: one card at a time, persistent progress, swipe gestures, detached response buttons, and a warm paper visual system. The remaining issue is presentation balance. The current screen uses a tall primary card, three visible deck layers, generous lower whitespace, a comparatively dominant green confirmation button, and a segmented progress track whose inactive state is easy to lose against the background. The requested redesign keeps the existing copy and interaction model intact while making the screen feel more premium, focused, and editorial.

## Goals / Non-Goals

**Goals:**

- Reduce the active card height enough to remove the empty lower area without making the card feel cramped.
- Rebalance internal spacing so the label, affirmation, and supporting paragraph feel intentional and vertically compact.
- Preserve the centered header composition and segmented progress bar while improving the spacing between them and making inactive segments slightly more legible.
- Keep the stacked-card metaphor, but soften it to two quieter decorative layers.
- Keep both response actions easy to tap and visually valid, with a softer muted-green treatment for `Está claro`.
- Preserve every visible card-screen string exactly as currently written.

**Non-Goals:**

- Do not change deck data, navigation, persistence, swipe semantics, or review behavior.
- Do not add new copy, icons, helper text, badges, or secondary actions.
- Do not introduce internal scrolling, dynamic truncation, or alternate card content structures.
- Do not redesign `HomeScreen` or `ReviewScreen`.

## Decisions

- **Use layout rebalancing instead of content restructuring.** The requested improvement is spatial, not informational. We will keep the same `affirmacao`, `dica`, progress text, and response labels, and refine container sizing, padding, and gaps instead of modifying copy or introducing new card sections.
- **Constrain the card with a capped visual height rather than relying on `flex: 1`.** The current top card expands to fill too much vertical space. A capped height or max-height based on viewport size keeps the deck feeling deliberate across devices while still allowing the screen to breathe on taller displays.
- **Anchor the content block toward the top half of the card with controlled bottom slack.** The card should retain generous top padding around 24px and deliberate gaps between eyebrow, title, and paragraph, but it should not use `space-between` or other distribution that recreates a large empty footer. The content should flow naturally and stop close to the paragraph.
- **Reduce decorative depth to exactly two background cards.** The deck metaphor stays, but only with two quiet layers behind the active card, using thinner borders, subtler offsets, and softer shadows so the main card stays dominant.
- **Refine progress visibility through contrast, not size.** The progress number remains at the top right and the segmented bar stays below the header row. Inactive segments become slightly darker or more opaque within the neutral palette rather than thicker or taller, preserving restraint while improving scanability.
- **Balance the action buttons by muting the green fill.** `Precisa melhorar` remains light and outlined. `Está claro` remains filled, but with a softer muted green and possibly a slightly lighter border so it reads as a valid option rather than the obviously preferred answer.
- **Keep the back arrow visually minimal while preserving a large hit target.** The visible chevron remains spare; the interaction affordance stays in padding/hit slop only.

## Risks / Trade-offs

- **Viewport-based card height could feel too short on compact devices** -> Mitigation: use a bounded range rather than a single fixed pixel height, and preserve comfortable button sizing below.
- **Softening the green button too much could reduce action clarity** -> Mitigation: keep filled-vs-outlined differentiation and sufficient text contrast even as saturation drops.
- **More visible inactive progress segments could compete with the active segment** -> Mitigation: improve visibility through subtle neutral contrast only, while keeping the active segment clearly warmer and darker.
- **Exact-copy preservation limits layout flexibility for longer cards** -> Mitigation: preserve the existing compact title fallback that reduces the affirmation size when it exceeds three lines.

## Migration Plan

No data migration is required. Implement the layout and styling updates in `CardScreen`, verify that all existing strings remain unchanged, and refresh any screen-level tests that depend on visible structure. Rollback is limited to restoring the previous style values because behavior, schema, and storage do not change.

## Open Questions

None. This design assumes the current swipe hint and swipe gestures remain in place, the copy stays untouched, and the premium diagnostic direction is achieved entirely through spacing, proportion, and palette tuning.
