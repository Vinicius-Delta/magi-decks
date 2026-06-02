## Context

The Entry Ritual screen (`ImprovementCollectionScreen.tsx`) currently renders a deck progress header bar (`progressHeader`) unconditionally in the non-focus branch of the render tree (line 1218). This means the progress bar appears even during locked, loading, and error states — states where the user cannot interact with the ritual and the progress data is either irrelevant (locked), stale (loading), or unavailable (error).

The progress bar is a multi-segment bar showing confirmed/total cards per deck via `renderedDeckProgress`, which is derived from `headerDeckProgress` state and `emptyDeckProgress` fallback.

## Goals / Non-Goals

**Goals:**
- Remove the progress header from locked, loading, error, and focus states
- Keep the progress header visible during pre-reveal, no-focus, and completion states

**Non-Goals:**
- No changes to the progress header component itself
- No changes to the data loading logic (`buildHeaderDeckProgress`, `reloadCollection`, etc.)
- No changes to the locked state component (`LockedRitualState`)
- No styling or layout changes (the animated wrapper reuses existing animated values)

## Decisions

1. **Conditional render at the call site** — Instead of modifying the progress header component or adding a prop, the simplest and most surgical approach is to conditionally render it with a guard at each call site.

2. **Remove from focus branch** — The `{progressHeader}` at line 1030 inside the `isFocusActive` branch is removed entirely. The focus branch already guarantees `status === 'focus'`, so no additional guard is needed.

3. **Guard condition for the non-focus branch** — The condition `!isLoading && !hasLoadError && snapshot?.status !== 'locked'` covers locked, loading, and error states:
   - `isLoading` is true when data is being fetched
   - `hasLoadError` is true when the snapshot failed to load
   - `snapshot?.status === 'locked'` is the pre-unlock blocked state
   
   When all three conditions are false, the ritual is in an active state (pre-reveal, no-focus, or completion) and the progress bar should render.

4. **Fade-out transition during cinematic reveal** — When the user taps to reveal (transition from pre-reveal to focus), the progress header fades out in sync with the card exit animation using the existing `stageExitProgress` shared value. This prevents a hard cut where the progress bar disappears instantly when the branch switches to focus:
   - An `Animated.View` wrapper with `opacity` driven by `stageExitProgress` is applied only when `isCinematicRevealActive` is true
   - The 150ms fade-out matches the card's `flipStageExitStyle` duration
   - Normal state transitions (no-focus ↔ pre-reveal, etc.) don't use this wrapper since they don't involve a cinematic exit

## Risks / Trade-offs

- **[Minimal]** If a new non-active status is added in the future, the guard must be updated to include it — but this is a standard maintenance concern.
- **[Negligible]** The progress bar data continues to be fetched even when hidden. Removing the data fetching for non-active states would be a further optimization but adds complexity without meaningful performance gain (the data is already loaded for the snapshot logic).