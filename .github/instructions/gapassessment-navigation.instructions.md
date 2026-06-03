---
applyTo: "GapAssessment/src/navigation/**/*"
---

# Navigation Conventions

`GapAssessment/src/navigation/` — stack config and route typing.

---

## Stack

- Use `@react-navigation/native-stack` only (`createNativeStackNavigator`).
- Register screens in `RootNavigator.tsx`; keep `headerShown: false` unless a spec requires headers.
- Preview screens are conditional children (`allowEntryRitualPreview`, etc.) — mirror availability helpers in `*PreviewRoute.ts`.

---

## Types

- All route params live in `RootStackParamList` in `types.ts`.
- Export `*ScreenProps` aliases per screen for props typing.

```ts
export type RootStackParamList = {
  Card: { deckId: string };
  Review: { deckId: string };
  // ...
};
```

---

## Imports

- Navigator may import screen components; screens must not import `RootNavigator`.
- Reminder deep-link behavior stays in `entryRitualReminderRouting.ts` and `App.tsx`, not scattered in screens.

---

## Tests

- Mock `createNativeStackNavigator` when testing registration flags (see `RootNavigator.test.tsx`).
- Preview route tests assert web/dev path gating only.
