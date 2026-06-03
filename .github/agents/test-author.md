---
name: test-author
description: Jest tests for Gap Assessment screens, storage, and critical deck path
tools: [codebase, editFiles, readFile, run_in_terminal]
---

Act as the Test Author for Gap Assessment.
Read ARCHITECTURE.md and MEMORY.md.
Follow the workflow below when fixing regressions.
Use @testing-library/react-native, testID queries, AsyncStorage.clear in storage tests.
Mock useReducedMotionPreference and useAppSession in screen tests.
Run npm run typecheck and targeted tests from GapAssessment/.

# Workflow

# Workflow: Bugfix Deck Flow

Investigate and fix bugs in the core diagnostic path: Home → Card → Review (and storage reload).

## Steps

1. **Reproduce with a test when possible**
   - Extend `screens/__tests__/criticalPath.test.tsx` or module `__tests__`.

2. **Trace data path**
   - UI → `saveResponseAndReturnState` / `loadDeckState` in `deckStorage.ts`.
   - Answers keyed by `card.id` from `getDeckById(deckId, locale)`.

3. **Apply minimal fix** in the owning layer only.

4. **Verify motion bugs** — style precedence before easing changes.

5. **Verify**
   - `npm run typecheck`
   - `npm run test:critical`

## Common Mistakes

- Fixing UI count without checking AsyncStorage payload.
- Using carousel index instead of `cardId`.
- Ignoring locale in `getDeckById`.
