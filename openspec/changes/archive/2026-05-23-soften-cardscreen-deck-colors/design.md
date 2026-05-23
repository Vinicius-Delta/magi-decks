## Context

`HomeScreen` already distinguishes decks with warm, deck-specific surface and accent recipes, while `CardScreen` still uses a shared neutral paper stack for every deck. The requested change is to bring some of that deck identity into `CardScreen`, but in a softer form that keeps the card flow calm, readable, and aligned with the paper-first design rules.

This is a local presentation change centered on `CardScreen.tsx`, with a possible small token touch if existing deck colors are reused directly. No data, route, copy, or interaction semantics need to change.

## Goals / Non-Goals

**Goals:**

- Make `CardScreen` feel visually related to the selected `HomeScreen` deck.
- Keep the card screen softer and quieter than the home deck cards.
- Preserve readability and the current paper-stack signature.
- Keep semantic action colors intact so confirmation and needs-work states remain easy to parse.

**Non-Goals:**

- Do not change swipe behavior, button labels, navigation, or storage.
- Do not introduce bold gradients or strong glow effects from `HomeScreen` directly onto `CardScreen`.
- Do not recolor the entire screen so heavily that deck identity competes with card content.
- Do not expand the token system unless the reused values clearly belong in shared theme code.

## Decisions

- **Use deck-specific soft tints, not full `HomeScreen` card treatments.**
  `CardScreen` should borrow each deck's family of colors but lower the intensity substantially. The safest application points are the decorative back layers, quiet border accents, and possibly a very light front-card surface shift.
  Alternative considered: applying the same saturated surfaces and accent glow used on `HomeScreen`. Rejected because it would overpower the card content and make the flow feel more decorative than diagnostic.

- **Keep the active card paper-led and readable.**
  The front swipe card remains primarily a lifted paper surface, with any deck tint staying subtle enough that text contrast and scan speed are unchanged.
  Alternative considered: making the active card fully deck-colored. Rejected because it weakens the shared card rhythm and risks violating the existing paper-first balance.

- **Do not repurpose semantic controls as deck identity carriers.**
  The detached answer buttons and progress semantics should keep their current meaning-based colors. Deck identity belongs in the card surfaces and stack treatment, not in confirmation or warning controls.
  Alternative considered: recoloring action buttons per deck. Rejected because it would blur semantic feedback and conflict with the rule that accent colors confirm state.

- **Prefer local composition before token expansion.**
  If the implementation can derive softer deck variants from existing `curriculo`, `portfolio`, and `linkedin` surface and accent tokens, keep the mapping local to `CardScreen.tsx`. Add shared theme tokens only if the softer variants are clearly reusable elsewhere.
  Alternative considered: adding a broad new token family up front. Rejected because this change is still single-screen and should stay surgical.

## Risks / Trade-offs

- **[Risk]** The card screen could become too colorful and lose its calm diagnostic feel.
  **Mitigation:** Limit deck color to softened layers, borders, or faint surface shifts, and compare against the neutral baseline during implementation.

- **[Risk]** Deck-specific tinting on the front card could reduce text contrast.
  **Mitigation:** Keep the front card close to `COLORS.surface` and avoid dark or saturated deck fills behind primary copy.

- **[Risk]** Local soft-tint recipes could duplicate logic from `HomeScreen`.
  **Mitigation:** Reuse existing deck color sources, but only extract shared helpers if both screens truly need the same abstraction.

- **[Risk]** The visual change could accidentally imply semantic meaning where none exists.
  **Mitigation:** Keep response buttons, swipe outcomes, and progress confirmation on the existing semantic colors.
