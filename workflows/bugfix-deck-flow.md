# Workflow: Bugfix Deck Flow

Investigate and fix bugs in the core diagnostic path: Home → Card → Review (and storage reload).

## When to Use This

- Saved answers wrong or lost
- Navigation stuck between deck screens
- Review Summary missing flagged cards
- Regressions after motion or UI refactors

## Before You Start

- Reproduce on target platform (iOS, Android, or web).
- Read `MEMORY.md` anti-patterns (debug opacity overrides, card ID vs index).
- Run `cd GapAssessment && npm run test:critical` to see current baseline.

## Steps

1. **Reproduce with a test when possible**
   - Extend `screens/__tests__/criticalPath.test.tsx` or the failing module's `__tests__`.
   - Mock `useReducedMotionPreference` to reduce flake in motion tests.
   - Done when the test fails before the fix.

2. **Trace data path**
   - UI event → `saveResponseAndReturnState` / `loadDeckState` in `deckStorage.ts`.
   - Confirm answers keyed by `card.id` from `getDeckById(deckId, locale)`.
   - Check `useFocusEffect` reload on screen focus if stale UI is reported.

3. **Apply minimal fix**
   - Touch only the layer that owns the bug (storage vs screen vs navigation).
   - Match existing patterns in `CardScreen.tsx` / `ReviewScreen.tsx`.

4. **Verify motion-specific bugs**
   - If animation looks frozen, inspect style array order before tuning easing (`MEMORY.md` Home card guardrails).
   - Confirm reduced-motion branches still show final state.

5. **Verify**
   - `npm run typecheck`
   - `npm run test:critical`
   - Focused test for the module you changed

## Checklist

- [ ] Reproduction test added or updated
- [ ] Fix traced to correct layer
- [ ] No new global state library introduced
- [ ] Card IDs stable in fix
- [ ] `test:critical` passes
- [ ] `typecheck` passes

## Common Mistakes

- Fixing UI count without checking AsyncStorage payload.
- Using carousel index when `DeckState.answers` uses `cardId`.
- Broad refactors while fixing a single-path bug.
- Ignoring locale — `getDeckById` must receive `locale` from `useLocale()`.
