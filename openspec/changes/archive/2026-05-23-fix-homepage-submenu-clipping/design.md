## Context

The web experience already defines a shared foreground max-width contract across major app surfaces, but the homepage submenu can render outside that boundary. The issue appears when submenu width/anchor logic does not account for container edges at wider or edge-aligned layouts, producing clipped or off-frame content.

## Goals / Non-Goals

**Goals:**
- Keep homepage submenu content visually contained within the same web foreground max-width rules.
- Ensure submenu positioning avoids horizontal overflow and clipping across supported web breakpoints.
- Preserve existing navigation structure and interaction model.

**Non-Goals:**
- Redesigning menu IA, labels, or submenu content.
- Changing native iOS/Android navigation behavior.
- Introducing new dependencies or a new layout framework.

## Decisions

1. Constrain submenu using existing container contract
   - Decision: Apply submenu boundary calculations against the same centered max-width container used by homepage foreground content.
   - Rationale: Reuses established width behavior and prevents per-component width drift.
   - Alternative considered: Using viewport-only clamping; rejected because it can still break alignment with centered content.

2. Add deterministic horizontal collision handling
   - Decision: On open and on resize, detect left/right overflow and reposition submenu within bounds before render stabilization.
   - Rationale: Makes behavior predictable and testable across edge alignments.
   - Alternative considered: Allowing overflow with scroll; rejected because it degrades menu readability and polish.

3. Keep implementation local to homepage navigation styles/logic
   - Decision: Limit code changes to homepage submenu positioning and relevant style rules.
   - Rationale: Surgical fix with low regression risk.
   - Alternative considered: Global overlay utility refactor; rejected as unnecessary scope for this bug.

## Risks / Trade-offs

- [Risk] Submenu repositioning could alter expected visual anchoring near container edges. -> Mitigation: Keep anchor preference unless overflow is detected; only shift as much as needed.
- [Risk] Resize-triggered recalculation may introduce flicker. -> Mitigation: Recalculate before paint where possible and avoid repeated state churn.
- [Risk] Existing styles may have hidden assumptions about absolute positioning. -> Mitigation: Validate affected breakpoints and menu depth manually during implementation.
