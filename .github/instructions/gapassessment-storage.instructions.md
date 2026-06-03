---
applyTo: "GapAssessment/src/storage/**/*.ts"
---

# Storage Conventions

AsyncStorage persistence in `GapAssessment/src/storage/`.

---

## Structure

- One module per concern: `deckStorage.ts`, `localeStorage.ts`, `metricsStorage.ts`, etc.
- Export async functions; no React imports.
- Import types only from `../types` (or local types if storage-specific).

---

## Keys and errors

- Build keys with helper functions (`DECK_STATE_KEY(deckId)`), not string literals in callers.
- Wrap persistence in try/catch, `console.error`, and rethrow — match `deckStorage.ts`.

---

## Deck state

- `DeckState` is the source of truth shape; answers keyed by `cardId`.
- Mutations go through `updateDeckState` / `persistDeckState` patterns; return updated state when screens need immediate UI sync (`saveResponseAndReturnState`).

```ts
export async function saveResponseAndReturnState(
  deckId: string,
  cardId: string,
  response: CardResponse
): Promise<DeckState> {
  return updateDeckState(deckId, (state) => {
    state.answers[cardId] = { cardId, response, timestamp: Date.now() };
  });
}
```

---

## Full reset

- User erase flows must call `eraseAllUserData` from `userDataReset.ts`, not ad-hoc key deletion in screens.

---

## Tests

- Use real `AsyncStorage` with `clear()` in `beforeEach` (see `deckStorage.test.ts`).
- Mock `Date.now` when testing timestamps.
