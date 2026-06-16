## Why

The Focus Completion Screen currently celebrates success but leaves the user on a static outcome until they manually leave via global navigation. Product direction now calls for a short celebration beat, then an automatic transition that stays on Focus Lens and re-resolves the next ritual state (`pre-reveal` or `no-focus`) instead of returning to Deck Catalog.

This aligns the implemented flow with an updated post-completion loop: acknowledge the cleared focus, then show what Focus Lens offers next without forcing a catalog detour.

## What Changes

- After the completion reveal animation settles, hold the celebration for **2 seconds**, then animate the completion outcome out.
- On dismiss, **remain on Focus Lens** and call the existing snapshot reload path to re-resolve the next state.
- Land on **`pre-reveal`** when eligible flagged cards remain, or **`no-focus`** when none remain.
- Respect **reduced motion** by skipping or shortening the exit animation while preserving the dwell and reload behavior.
- **Do not auto-dismiss** in Focus Lens preview / screenshot mode so `focus-lens-state-completion` stays stable for marketing captures.
- Update canonical product docs (`CONTEXT.md`) to replace “returns user to Deck Catalog” after completion with the new Focus Lens continuation behavior.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `focus-lens`: Change completion outcome exit behavior from manual Deck Catalog return to timed celebration dismiss plus in-place Focus Lens state re-resolution.

## Impact

- Affected specs: `focus-lens`.
- Affected code: `GapAssessment/src/screens/ImprovementCollectionScreen.tsx` (completion dismiss timer, exit animation, reload transition), related screen tests.
- Affected docs: `CONTEXT.md` completion rules (recommended follow-up in same change or immediately after).
- Preview / screenshots: no behavior change in `FocusLensPreview` routes.
- Out of scope: changing `focusLensData.ts` completion detection rules, new Next Focus during celebration, Deck Catalog navigation as the default completion exit.
