## Context

Title typography is currently applied per-screen, which created drift between header titles and prompt titles across Home, Card, Onboarding, and Review flows. The proposal establishes a shared-theme approach where those screens consume common title roles, plus compact fallback behavior for long prompt titles. Constraints are to preserve current flow behavior and avoid introducing new text components.

## Goals / Non-Goals

**Goals:**
- Define a single source of truth for `screenHeaderTitle` and `promptTitle` styling in the GapAssessment theme layer.
- Define compact prompt-title behavior that can be reused by Card and Onboarding long-title cases.
- Ensure migrated screens render consistent title hierarchy without regressing existing user flow readability.
- Keep spec coverage aligned for `deck-assessment`, `onboarding-screen`, and `review-summary`.

**Non-Goals:**
- Redesigning global typography scale outside title roles.
- Reworking unrelated screen copy, layout, or navigation behavior.
- Creating a new generic text component abstraction.

## Decisions

1. Shared theme role exports for title usage
- Decision: Add/keep shared title role exports in the GapAssessment theme layer and have target screens consume them directly.
- Rationale: This removes per-screen drift and keeps title updates centralized.
- Alternative considered: Keep local per-screen styles and align manually. Rejected because drift returns quickly and increases maintenance cost.

2. Compact variant as a role-level helper, not a new component
- Decision: Represent compact title behavior as a prompt-title variant/helper in existing theme/text-role usage.
- Rationale: Satisfies long-title readability while keeping implementation minimal and consistent with existing architecture.
- Alternative considered: Introduce a new reusable title component. Rejected because it adds abstraction not required for this scope.

3. Incremental screen migration aligned to flow order
- Decision: Migrate Home, Card, Onboarding, and Review title usage directly to shared roles, then verify the end-to-end flow and long-title cases.
- Rationale: Keeps change surgical and verification straightforward against user-facing path.
- Alternative considered: Broad typography sweep across all screens. Rejected as out of scope and higher regression risk.

## Risks / Trade-offs

- [Long titles still overflow in edge cases] -> Mitigation: Keep compact fallback behavior and verify with known long onboarding/card strings.
- [Visual regression from shared role changes] -> Mitigation: Restrict role updates to intended title semantics and verify Onboarding -> Home -> Card -> Review flow.
- [Hidden coupling in existing screen-level styles] -> Mitigation: Migrate only title bindings and avoid unrelated layout/style edits.

## Migration Plan

1. Ensure shared title role exports/helpers are present in GapAssessment theme layer.
2. Migrate screen title bindings to shared roles for Home, Card, Onboarding, and Review.
3. Validate compact fallback behavior for long onboarding/card titles.
4. Keep delta specs aligned for `deck-assessment`, `onboarding-screen`, and `review-summary`.
5. If regression is found, roll back only the affected screen binding while keeping shared role definitions intact.

## Open Questions

- None currently. Existing task list and proposal provide enough scope for implementation and verification.
