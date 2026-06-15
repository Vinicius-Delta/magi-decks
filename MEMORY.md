# Memory

_Last updated: 2026-06-03. Re-run the `update-memory` agent after major architectural changes._

## Architectural Decisions

### Decision: Local-only persistence (no backend)

**What:** All user progress, locale, metrics, and ritual state persist via AsyncStorage modules in `GapAssessment/src/storage/`. There is no network client in app source.

**Evidence:** `package.json` has no HTTP SDK; grep across `src/` finds no `fetch`/GraphQL; `ARCHITECTURE.md` > Data Access.

**What to avoid:** Adding API clients, sync layers, or auth without an explicit product change. Do not assume cloud backup or accounts exist.

**Constraint documented in:** `ARCHITECTURE.md` > Data Access

---

### Decision: PostHog product analytics (core funnel, optional)

**What:** Product analytics uses PostHog via `GapAssessment/src/analytics/`. Screens call `useAnalytics().track()` on committed state changes (deck start/answer/complete, Focus Lens unlock/reveal/complete, onboarding, user data reset). Screen views use manual React Navigation tracking in `App.tsx`. Autocapture for touches is off.

**Evidence:** `posthog-react-native` in `package.json`; `PostHogProvider` in `App.tsx`; `src/analytics/` module.

**What to avoid:** Sending card copy, resume text, or other PII in event properties. Do not call `capture` from `storage/` modules. Do not instrument preview routes as production funnel events.

**Constraint documented in:** `ARCHITECTURE.md` (analytics layer); `.env.example` for `EXPO_PUBLIC_POSTHOG_*`

---

### Decision: Screen-local state, not a global store

**What:** Screens use `useState`/`useCallback`; cross-cutting state uses small React Contexts (`LocaleContext`, `SonicFeedbackContext`, `AppSessionContext`). Deck progress is loaded from `storage/`, not held in a global store.

**Evidence:** No Redux/Zustand/MobX in `GapAssessment/package.json`; `HomeScreen.tsx`, `CardScreen.tsx` patterns; `AppSessionContext.tsx` only exposes reset.

**What to avoid:** Introducing Redux, Zustand, or MobX for deck flow unless the team explicitly requests it.

**Constraint documented in:** `ARCHITECTURE.md` > State Management Pattern

---

### Decision: Generated deck modules from JSON

**What:** Deck copy is authored in `src/content/decks/*.json`, compiled to `data/decks/generated.ts` and `generatedEn.ts`, and consumed via `getDecks(locale)`.

**Evidence:** `scripts/generate-decks.cjs`; `data/decks/index.ts`; `npm run generate:decks` in `package.json`.

**What to avoid:** Hand-editing `generated.ts` / `generatedEn.ts`. Edit JSON, then run `npm run generate:decks`.

**Constraint documented in:** `ARCHITECTURE.md` > Data Flow

---

### Decision: Native stack navigation

**What:** `@react-navigation/native-stack` with typed `RootStackParamList`; preview routes registered only when dev flags/URL helpers allow.

**Evidence:** `RootNavigator.tsx`, `navigation/types.ts`, `App.tsx`; tests in `navigation/__tests__/`.

**What to avoid:** `@react-navigation/stack` (JS stack). Do not add screens only in previews without gating like existing `*PreviewRoute.ts` helpers.

**Constraint documented in:** `ARCHITECTURE.md` > Navigation

---

### Decision: Shared UI primitives (`components/ui/`)

**What:** Production screens use standardized `AppButton`, card primitives, `ScreenHeader`, `SegmentedProgress`, etc. from `components/ui/`. Deck visual identity comes from `theme/deckThemes.ts`.

**Evidence:** Recent migration in `openspec/changes/standardize-ui-components-and-design-docs/tasks.md`; `CardScreen.tsx` imports from `../components/ui`.

**What to avoid:** Duplicating button skins, deck color maps, or card layer stacks inside individual screens when a shared primitive exists.

**Constraint documented in:** `ARCHITECTURE.md` > UI and Design System; `DESIGN.md` (`sourceOfTruth: tokens.ts`)

---

### Decision: Focus Lens lives on `ImprovementCollectionScreen`

**What:** Route name `FocusLens` maps to `ImprovementCollectionScreen`, not a separate screen file. Preview uses `FocusLensPreview` with injected state.

**Evidence:** `RootNavigator.tsx`; commit history (`feat: implement Entry Ritual state management`).

**What to avoid:** Creating a parallel `EntryRitualScreen.tsx` unless navigation is intentionally split.

---

### Decision: Removed unified top-bar shell

**What:** A unified top-bar shell was proposed in OpenSpec then removed; navigation chrome is per-screen (`ScreenHeader`, `GlobalNavigation` overlay).

**Evidence:** Git `1b691a0 chore: remove unified top-bar shell implementation`.

**What to avoid:** Reintroducing a global shell wrapper without a new approved spec.

---

### Decision: Separate Next.js demo web app

**What:** The public Demo Web Experience lives in a separate `DemoWeb/` Next.js app instead of a `/demo` route inside `GapAssessment/`.

**Evidence:** `docs/adr/0001-separate-next-demo-web-app.md`; resolved during grill-with-docs session.

**What to avoid:** Coupling the shortened public demo to production Expo navigation, `AsyncStorage` deck state, or dev-only Focus Lens preview routes.

---

### Decision: Restricted AI exploration paths

**What:** Do not read `openspec/changes/archive/` or `legacy_documentation/` unless the user explicitly asks.

**Evidence:** `AGENTS.md` §5–6.

**What to avoid:** Using archived specs or legacy docs as current truth during routine tasks.

---

## Patterns In Use

- **Stable card IDs:** Answers keyed by `card.id` in `DeckState.answers`, never carousel index (`CONTEXT.md` — Card ID).
- **Storage as functions:** `deckStorage.ts`, `metricsStorage.ts`, etc. export async helpers; screens call them directly.
- **Locale-aware decks:** `getDeckById(id, locale)` and `useLocale()` on every screen that shows deck copy.
- **Colocated tests:** `__tests__/` next to source; critical path harness mocks navigation instead of full app shell.
- **Motion on UI thread:** Reanimated shared values + Gesture Handler for press/drag; respect `useReducedMotionPreference()`.
- **Design tokens:** Import from `theme/tokens.ts`; deck accents via `getDeckTheme(deckId)`.
- **Web layout cap:** `theme/layout.ts` constrains max width on web; check `Platform.OS === 'web'` for web-only styles.

---

## Anti-Patterns

### Debug styles overriding animated properties

**Don't do this:** Apply a debug `StyleSheet` with fixed `opacity: 1` or fixed `transform` *after* `useAnimatedStyle` on the same view.

**Reason:** Animated values change but the UI looks frozen; wasted time tuning easing (see `memory/home-card-animation-memory.md`, 2026-05-21).

**Do this instead:** Use temporary color-only probes; remove probes after validation; check style array order before changing motion parameters.

---

### `{value && <Component />}` with numeric state

**Don't do this:** `{answeredCount && <Text>…</Text>}` when `answeredCount` can be `0`.

**Reason:** React Native can try to render `0` outside `<Text>` and crash.

**Do this instead:** Ternary (`answeredCount > 0 ? … : null`) or `!!answeredCount && …`.

**Constraint documented in:** `.agents/skills/vercel-react-native-skills` (project rule)

---

### Hand-editing generated deck TypeScript

**Don't do this:** Patch `generated.ts` to fix copy or card order.

**Do this instead:** Edit `content/decks/*.json`, run `npm run generate:decks`, commit JSON + generated output together.

---

### Duplicating deck theme maps in screens

**Don't do this:** Inline per-deck colors in a screen when `getDeckTheme` / `getDeckAccentFillStyle` already exist.

**Do this instead:** Extend `theme/deckThemes.ts` once; consume from screens and `components/ui/`.

---

### Using archived OpenSpec as current spec

**Don't do this:** Implement from `openspec/changes/archive/` without user direction.

**Do this instead:** Use active changes under `openspec/changes/` (non-archive) or ask the user.

---

## Recurring AI Suggestion Problems

- AI often suggests **Redux/Zustand/MobX**. This project does not use them — use screen state + `storage/` + existing Contexts.
- AI often suggests **REST/GraphQL/Firebase** for progress. Progress is **AsyncStorage only** — extend `storage/` modules.
- AI often suggests **TouchableOpacity**. Use **Pressable** (`react-native` or `react-native-gesture-handler` in lists).
- AI often suggests **editing generated deck TS**. Edit **JSON + generate script** instead.
- AI often suggests **new global navigation shell**. Per-screen headers and `GlobalNavigation` overlay are the current model; unified shell was removed.
- AI often suggests **animating width/height/margin** for motion. Prefer **transform and opacity** (Reanimated) per project RN skills.
- AI often conflates **Focus Lens** with a separate tab product — it is a **gated route** (`FocusLens`) with evidence rules in `CONTEXT.md`.
- AI often treats **preview hubs** (`reviewLayouts`, `reviewExpandMotion`, carousel preview) as production paths — they are **dev/URL-gated** only.

---

## Notes Migrated from `memory/`

The following ad-hoc note is folded into **Anti-Patterns > Debug styles** above. The file `memory/home-card-animation-memory.md` can remain as detail; prefer this `MEMORY.md` entry for AI sessions.

- Scope: `HomeScreen.tsx` card 2 gradient animation (`card2Motion` channel).
- Verification: confirm shared value changes, visible layer change, no later style override, no `temporary*` leftovers.
