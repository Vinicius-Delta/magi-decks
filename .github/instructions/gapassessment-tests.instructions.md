---
applyTo: "GapAssessment/**/__tests__/**/*"
---

# Test Conventions

Jest + `@testing-library/react-native` in `GapAssessment/`.

---

## Location and naming

- Colocate: `__tests__/<module>.test.ts(x)` beside the code under test.
- Critical path: `screens/__tests__/criticalPath.test.tsx` — keep passing when changing deck flow.

---

## Mocks

- Clear `AsyncStorage` in storage tests.
- Mock `useReducedMotionPreference` and `useAppSession` in screen tests when motion or reset behavior interferes.
- Mock navigation with a local harness (`FlowHarness` pattern) instead of booting full `App.tsx` unless integration is required.

```tsx
jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));
```

---

## Locale

- Use `DEFAULT_LOCALE` and `translations` from `i18n/` when asserting copy, or mock `LocaleContext` for isolated widgets.

---

## Assertions

- Prefer `testID` queries for interactive UI.
- For styles, flatten with `StyleSheet.flatten` (see `AppButton.test.tsx`).
- Use `waitFor` / `act` for async storage and focus effects.

---

## Do not

- Do not test generated deck files for copy correctness — test `content/decks` JSON parity or `deckParity.test.ts` instead.
- Do not add network mocks — there is no API layer.
