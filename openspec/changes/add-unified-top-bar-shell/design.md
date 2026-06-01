## Context

The app currently renders header controls independently in `HomeScreen`, `ImprovementCollectionScreen`, `CardScreen`, and `ReviewScreen`. While behaviors are valid, the shell is visually inconsistent and duplicates interaction patterns (left affordance, title placement, and utility access) across screens.

The requested direction is to adapt a compact top bar inspiration into the existing paper-led design system, not copy it literally. The change must preserve behavior semantics already established in specs: Global Navigation remains floating on top-level surfaces, Card and Review flows keep current outcome behavior, and localization/accessibility remain intact.

## Goals / Non-Goals

**Goals:**
- Introduce one reusable top-bar shell with left circular slot, centered title, and right circular slot.
- Use that shell on Home, Entry Ritual, Card, and Review with context-aware actions.
- Keep existing route outcomes and flow semantics unchanged.
- Keep the existing utility menu actions (tutorial and language) but expose them through a consistent right-slot trigger.
- Keep Global Navigation behavior unchanged while coexisting with the new top bar on top-level screens.

**Non-Goals:**
- Do not add new product features such as notifications or create/add flows.
- Do not replace floating Global Navigation with top tabs.
- Do not change deck progression, review expansion rules, retake rules, or entry-ritual eligibility logic.
- Do not redesign onboarding or other non-targeted surfaces.

## Decisions

### 1) Add a shared `AppTopBar` component for shell consistency
Use one reusable component under `src/components/` with slot-based props:
- `title`
- `leftAction` (optional)
- `rightAction` (optional)
- `leftPlaceholder` / `rightPlaceholder` for visual symmetry

This keeps styling and accessibility in one place and avoids per-screen divergence.

Alternatives considered:
- Keep per-screen header implementations: rejected due repeated logic and inconsistent shell behavior.
- Move to native-stack headers: rejected because current screens rely on custom animated/scrolling layouts and custom actions.

### 2) Keep action semantics exactly as currently defined per screen
Map slots to current behavior:
- Home: left placeholder (non-interactive), right utility menu.
- Entry Ritual: left return to Deck Catalog, right utility menu.
- Card: left back action, right utility menu.
- Review: left return action, right utility menu.

Alternatives considered:
- Introduce new left/right actions (notifications, add flow): rejected as out-of-scope feature addition.
- Hide empty slots: rejected because it breaks the chosen symmetric shell language.

### 3) Preserve floating Global Navigation contract
Top-level screens keep existing Global Navigation overlay and semantics. The new top bar is complementary chrome, not a replacement navigation system.

Alternatives considered:
- Replace Global Navigation with top segmented nav: rejected due explicit product decision to keep existing two-destination floating behavior.

### 4) Keep utility menu logic centralized and reused
Extract or share utility-menu state/handlers to avoid duplicating tutorial/language logic across screens while keeping copy and persistence semantics unchanged.

Alternatives considered:
- Implement separate menu logic per screen: rejected due maintenance risk and behavior drift.

## Risks / Trade-offs

- Slot symmetry can imply inactive affordances (Home left placeholder) -> Mitigation: keep placeholder visually quieter and non-interactive with clear accessibility state.
- Added top chrome could compete with content density on smaller screens -> Mitigation: preserve compact sizing and existing shared spacing contracts.
- Utility menu reuse across screens can accidentally alter existing language/tutorial behavior -> Mitigation: preserve current action handlers and add regression tests for both actions.
- Coexisting top bar plus floating Global Navigation may feel heavy on top-level screens -> Mitigation: keep top bar visually light and preserve existing hide-on-scroll behavior for floating nav.

## Migration Plan

1. Build shared `AppTopBar` component and style tokens usage.
2. Integrate on Home, Entry Ritual, Card, and Review using current action semantics.
3. Reuse utility-menu logic for the right slot and preserve localization behavior.
4. Verify visual/layout behavior for native and web constrained-width contexts.
5. Add/update tests for action routing, accessibility states, and Global Navigation coexistence.

Rollback: revert screen integrations to current header implementations while keeping the shared component unused, then remove the unused component in a follow-up cleanup.

## Open Questions

- Should the right utility-menu trigger icon remain identical across all four target screens, or should Home keep its current dots icon while others use a simpler glyph?
