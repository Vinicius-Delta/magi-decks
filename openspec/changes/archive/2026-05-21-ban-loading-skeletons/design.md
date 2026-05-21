## Context

The app currently uses a shared skeleton placeholder component for screen loading states, but the visible product direction is moving toward quieter, cleaner screen transitions. Skeleton scaffolds were already causing a noticeable flash in the onboarding-to-home handoff, and the same pattern exists in other navigational screens.

## Goals / Non-Goals

**Goals:**
- Remove skeleton and shimmer placeholders from navigational loading states.
- Keep loading behavior minimal and visually neutral so screen transitions feel continuous.
- Avoid introducing a new loading animation system or external dependency.

**Non-Goals:**
- Redesigning the visual language of loaded screens.
- Adding spinners, progress bars, or decorative loading art.
- Changing the underlying data-loading flow unless it is needed to avoid a flash.

## Decisions

- Use blank or neutral transition surfaces on screens that are still loading, instead of fake content skeletons.
  - Rationale: the app already has strong screen-level motion, so the loading state should stay out of the way.
  - Alternative considered: keep skeletons but fade them out faster. Rejected because it still reads as a placeholder scaffold.

- Keep loading logic local to each screen.
  - Rationale: the current screens already own their data loading and transition timing, so a shared global loading layer would add coupling without improving the user experience.
  - Alternative considered: centralize loading into a navigator-level overlay. Rejected because it would be more invasive and harder to reason about.

- Remove placeholder-only code paths and imports as part of the cleanup.
  - Rationale: this keeps the repo honest and avoids carrying dead UI that can be reused accidentally.
  - Alternative considered: leave the shared placeholder component in place. Rejected unless there is an active use for it outside navigational screens.

## Risks / Trade-offs

- [Blank loading surface can feel empty on slow loads] → Keep the loading window short and preserve the screen background so the handoff still feels intentional.
- [Unused placeholder component may linger] → Remove the component once no screens reference it anymore.
- [Future screens may reintroduce skeletons by accident] → Codify the rule in the spec so new loading states follow the same constraint.

## Migration Plan

1. Replace skeleton branches in the current navigational screens with neutral loading surfaces.
2. Remove any placeholder-only timers, imports, and references.
3. Delete the shared placeholder component if it is no longer referenced.
4. Run typecheck and the critical onboarding flow test to confirm the transition path still works.

## Open Questions

- Should the shared `LoadingPlaceholder` component be deleted immediately, or kept temporarily for non-navigational uses that may appear later?
