---
applyTo: "GapAssessment/src/screens/**/*.tsx"
---

# Screen Conventions

Rules for route-level screens under `GapAssessment/src/screens/`.

---

## Naming and exports

- File name matches the route component: `HomeScreen.tsx` → `export function HomeScreen`.
- Props type from `navigation/types.ts`: `HomeScreenProps`, `CardScreenProps`, etc.
- Preview-only hubs stay under `reviewLayouts/`, `reviewExpandMotion/`, or dedicated preview files — do not treat them as production navigation targets.

---

## Imports

- Deck content: `getDeckById` / `getDecks` from `../data/decks` with `locale` from `useLocale()`.
- Persistence: call `../storage/*` async functions; do not embed AsyncStorage in screens.
- Shared UI: import from `../components/ui` barrel when a primitive exists (`AppButton`, `ScreenHeader`, `SegmentedProgress`, card primitives).
- Deck colors: `getDeckTheme`, `getDeckAccentFillStyle` from `../theme/deckThemes` — no inline deck color maps.
- Tokens: `COLORS`, `SPACING`, `TYPE_SCALE` from `../theme/tokens`.

---

## State

- Screen flow uses `useState` + `useCallback`; deck progress is loaded/saved via `storage/`, not global stores.
- Reload on focus with `useFocusEffect` when returning from another route may have changed storage.
- Respect `useReducedMotionPreference()` before running entrance or gesture motion.

```tsx
const { t, locale } = useLocale();
const deck = getDeckById(deckId, locale);
const state = await loadDeckState(deckId);
```

---

## Navigation

- Use `navigation.navigate` / `goBack` with typed params from `RootStackParamList`.
- Do not register new production routes only in preview helpers — follow `RootNavigator.tsx` and optional `*PreviewRoute.ts` gating.

---

## Motion

- Use Reanimated `useSharedValue` + `useAnimatedStyle`; animate transform/opacity, not layout dimensions.
- Use `GestureDetector` for drag/press when coordinating with scroll (see `HomeScreen`, `CardScreen`).
- Never apply debug styles with fixed `opacity` or `transform` after animated styles (see `MEMORY.md`).

---

## Conditional render

- Do not use `{count && <Text>}` when `count` can be `0`. Use a ternary or `count > 0`.
