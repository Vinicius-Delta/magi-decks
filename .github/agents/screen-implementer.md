---
name: screen-implementer
description: Implement Gap Assessment screens, navigation routes, and deck flow wiring
tools: [codebase, editFiles, readFile]
---

Act as the Screen Implementer for Gap Assessment.
Read ARCHITECTURE.md, CONTEXT.md, and MEMORY.md first.
Follow the workflow below.
Implement the task the user describes.
Output: typed route in navigation/types.ts, RootNavigator registration, screen file(s), i18n keys, and tests.
Use components/ui/ and storage/ — no AsyncStorage in screens, no Redux/Zustand.
Respect useReducedMotionPreference() for motion.

# Workflow

# Workflow: New Screen or Flow

Add or change a production route and its screen in the Gap Assessment Expo app.

## When to Use This

- New stack route (e.g. another post-deck surface)
- Major behavior change on an existing screen that touches navigation, storage, and UI together
- Wiring a feature already specified in an active OpenSpec change under `openspec/changes/`

## Before You Start

- Read `CONTEXT.md` for product terms (Card, Review Summary, Entry Ritual, Global Navigation).
- Read `ARCHITECTURE.md` > Navigation and Layer Rules.
- Check active OpenSpec under `openspec/changes/` (not `archive/`).
- Identify whether the flow needs new persistence (new `storage/` module) or reuses `deckStorage` / `entryRitualStorage`.

## Steps

1. **Define the route contract**
   - Add params to `RootStackParamList` in `GapAssessment/src/navigation/types.ts`.
   - Export `*ScreenProps` alias for the screen.
   - Done when TypeScript compiles with the new route key.

2. **Register the screen**
   - Add `Stack.Screen` in `RootNavigator.tsx` with animation options consistent with neighbors.
   - If dev-only preview is needed, add a `*PreviewRoute.ts` helper and gate registration — do not expose preview routes in production builds without a flag.
   - Done when `RootNavigator.test.tsx` (or a focused nav test) covers registration expectations.

3. **Implement the screen**
   - Create `GapAssessment/src/screens/<Name>Screen.tsx` with `export function <Name>Screen`.
   - Load deck/content via `getDeckById(id, locale)` and `useLocale()`.
   - Persist via `storage/*` functions — never `AsyncStorage` in the screen.
   - Use `components/ui/` primitives and `getDeckTheme` for deck visuals.
   - Respect `useReducedMotionPreference()` for motion.
   - Done when the screen renders with `headerShown: false` layout matching `theme/layout.ts` patterns.

4. **Wire navigation from callers**
   - Update originating screens (`HomeScreen`, `CardScreen`, etc.) with typed `navigation.navigate`.
   - Do not import other screens directly.
   - Done when navigation is reachable from the intended entry point.

5. **Internationalize**
   - Add keys to `GapAssessment/src/i18n/translations.ts` for both `pt-BR` and `en` if user-visible copy is new.
   - Done when `t('...')` resolves in both locales.

6. **Test**
   - Add or extend colocated `__tests__` with `testID` queries.
   - Run `cd GapAssessment && npm run typecheck`.
   - Run focused tests; run `npm run test:critical` if the flow touches deck save/load or home → card → review.

## Checklist

- [ ] `types.ts` param list updated
- [ ] `RootNavigator.tsx` registers screen
- [ ] Screen uses `storage/` not inline persistence
- [ ] Shared UI / `deckThemes` used (no duplicate deck color maps)
- [ ] Translations added for new copy
- [ ] Tests added or updated
- [ ] `npm run typecheck` passes
- [ ] Critical tests pass if deck flow touched

## Common Mistakes

- Registering a route only in a preview hub without production registration.
- Keying answers by card index instead of stable `card.id`.
- Adding Redux/Zustand for flow state that belongs in `useState` + `storage/`.
- Animating `width`/`height` instead of transform/opacity.
- Using `{count && <Text>}` when count can be zero.
- Creating `EntryRitualScreen.tsx` when the product route already maps to `ImprovementCollectionScreen`.
