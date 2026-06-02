## Why

The Entry Ritual screen shows a deck progress bar unconditionally during the locked, loading, and error states. These states are transitional or blocked — the user cannot act on progress information, making the progress bar distracting and visually cluttered. Removing it from these non-active states improves visual clarity and reinforces that the ritual is not yet ready.

## What Changes

- Remove the deck progress header bar from the Entry Ritual screen when the screen is in the **locked** state
- Remove the deck progress header bar when the screen is showing a **loading** state
- Remove the deck progress header bar when the screen is showing an **error** state
- Keep the progress header visible in active states: **pre-reveal**, **no-focus**, and **completion**
- Remove the progress header from the **focus** state (both branches)
- Fade out the progress header during the cinematic reveal transition using `stageExitProgress`, in sync with the card exit animation

## Capabilities

### New Capabilities

*(none — this is a UI refinement within the existing entry-ritual capability)*

### Modified Capabilities

- `entry-ritual`: Requirement for when the progress header is rendered during non-active states is being refined

## Impact

- `GapAssessment/src/screens/ImprovementCollectionScreen.tsx`
  - Remove `{progressHeader}` from the focus branch (line 1030)
  - Animate `progressHeader` fade-out during cinematic reveal via `stageExitProgress` and `useAnimatedStyle`
  - Guard at line 1218 already covers locked/loading/error; unaffected for pre-reveal/no-focus/completion