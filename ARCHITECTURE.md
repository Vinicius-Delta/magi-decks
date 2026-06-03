# Architecture

## System Overview

Gap Assessment is an offline-first Expo React Native app (`GapAssessment/`) embedded in a documentation-and-spec repository at the repo root. The app is organized **by technical layer** under `GapAssessment/src/` (screens, components, storage, data, navigation, theme) rather than by product feature modules. There is **no global state library** (no Redux, Zustand, or MobX): screens hold local `useState`, cross-cutting concerns use React Context (`LocaleProvider`, `SonicFeedbackProvider`, `AppSessionProvider`), and persistence goes through async functions in `storage/`.

Deck content is authored as JSON, compiled into TypeScript modules, and read at runtime from `data/decks/`. User answers and progress live in `@react-native-async-storage/async-storage` via `deckStorage.ts` and related modules. There is **no remote API** in the application source.

**Runtime:** Expo ~54.0.33 • React 19.1.0 • React Native 0.81.5 • Node v22.22.0 • TypeScript ~5.9.2

---

## Repository Layout

```
jimo/                              # product docs, OpenSpec, AI context (not app runtime)
├── CONTEXT.md                     # domain terms and product rules
├── PRODUCT.md                     # product positioning
├── DESIGN.md / DESIGN.json        # design system source of truth
├── openspec/                      # change proposals and specs
├── docs/                          # design-system HTML and reference docs
├── agents/ / .github/agents/      # AI setup agent definitions
├── .agents/skills/                # bundled agent skills (RN, design, etc.)
├── memory/                        # ad-hoc decision notes (not MEMORY.md)
└── GapAssessment/                 # Expo app — primary implementation
    ├── App.tsx                    # shell: fonts, providers, NavigationContainer
    ├── index.ts                   # Expo entry (registerRootComponent)
    ├── package.json
    ├── scripts/generate-decks.cjs # JSON → generated TS deck modules
    └── src/                       # all application code
```

---

## Folder Structure

```
GapAssessment/src/
├── appSession/           # AppSessionContext — user data reset across the app
├── components/         # shared UI (feature-specific + design-system barrel)
│   ├── ui/             # standardized primitives (AppButton, cards, headers, progress)
│   ├── review/         # Review Summary accordion and flagged-item UI
│   ├── GlobalNavigation.tsx
│   ├── ShaderBackground.tsx
│   └── StartupSplash.tsx
├── content/decks/       # source JSON for deck generation (authoring)
├── data/decks/          # generated deck catalogs (pt-BR + en) — runtime read
├── hooks/              # small reusable hooks (motion, title layout)
├── i18n/               # LocaleContext, translations, locale resolution
├── navigation/         # RootNavigator, route types, preview-route helpers
├── notifications/      # expo-notifications setup and reminder handling
├── screens/            # route-level screens and motion/layout preview hubs
│   ├── reviewExpandMotion/
│   ├── reviewLayouts/
│   └── entryRitualPreview/
├── sonicFeedback/      # SonicFeedbackContext — optional sound feedback
├── storage/            # AsyncStorage persistence (decks, onboarding, metrics, locale)
├── theme/              # tokens, layout, deckThemes, design-doc helpers
├── types/              # shared TypeScript domain types (Deck, Card, DeckState, …)
└── utils/              # haptics, sonic feedback, shared transitions, helpers
```

**Tests** colocate under `__tests__/` next to the module they cover (e.g. `storage/__tests__/deckStorage.test.ts`, `screens/__tests__/criticalPath.test.tsx`).

---

## Layer Rules

Import direction observed in production code:

| Layer | May import from | Must not import |
|-------|-----------------|-----------------|
| `screens/` | `components/`, `navigation/types`, `storage/`, `data/`, `hooks/`, `i18n/`, `theme/`, `utils/`, `types/`, `appSession/`, `sonicFeedback/` | Other screens (avoid screen-to-screen imports) |
| `components/` | `theme/`, `utils/`, `hooks/`, `i18n/`, `types/`, sibling components | `screens/`, `storage/` (except where a component truly owns persistence — rare) |
| `storage/` | `types/` only | `screens/`, `components/`, `navigation/` |
| `data/decks/` | `types/`, `i18n/types` | `storage/`, `screens/`, React |
| `navigation/` | `screens/` (screen components), `navigation/types`, screen-local types (e.g. `entryRitualData`) | `storage/` directly in navigator |
| `types/` | nothing from app layers | any app module |
| `theme/` | other `theme/` files, `types/` if needed | `screens/`, `storage/` |
| `utils/` | `theme/`, `types/` as needed | `screens/` |

`App.tsx` sits above `src/` and wires providers, `NavigationContainer`, and `RootNavigator`.

**OpenSpec and legacy docs:** `openspec/changes/archive/` and `legacy_documentation/` are out of scope for routine exploration unless explicitly requested (`AGENTS.md`).

---

## Data Flow

```
content/decks/*.json
        │
        ▼  npm run generate:decks
data/decks/generated.ts | generatedEn.ts
        │
        ▼  getDecks(locale) / getDeckById()
    screens (CardScreen, HomeScreen, …)
        │
        ▼  saveResponse / loadDeckState / archive…
    storage/deckStorage.ts  ──►  AsyncStorage
        │
        ▼  useState / useFocusEffect reload
    UI re-render
```

**User action → persistence (CardScreen pattern):**

1. User selects `CardResponse` (`'ja-fiz' | 'preciso-melhorar'`).
2. Screen calls `saveResponseAndReturnState(deckId, cardId, response)`.
3. `deckStorage` updates `DeckState.answers` and writes JSON to AsyncStorage.
4. Screen updates local index/count state from returned `DeckState`.

**Metrics and onboarding** follow the same storage-module pattern (`metricsStorage.ts`, `onboardingStorage.ts`, `entryRitualStorage.ts`, `localeStorage.ts`).

---

## State Management Pattern

**No centralized store.** State is split as follows:

| Concern | Mechanism | Example |
|---------|-----------|---------|
| Screen flow | `useState` + `useCallback` in screen | `CardScreen`: `currentIndex`, `answeredCount`, `isAnimating` |
| Locale | `LocaleContext` + `useLocale()` | `t('home.title')`, `setLocale` |
| App-wide reset | `AppSessionContext` | `requestUserDataReset()` → `eraseAllUserData()` + remount |
| Sound preference | `SonicFeedbackContext` | `useSonicFeedback()` |
| Motion | Reanimated `useSharedValue` in screen/component | `HomeScreen` card drag, `CardScreen` transitions |
| Reduced motion | `useReducedMotionPreference()` hook | gates animation branches |

**Deck progress is not kept in React Context.** Screens load from `storage/` on focus or after mutations.

```tsx
// Representative: CardScreen loads persisted state on mount
const deck = getDeckById(deckId, locale);
// …
await loadDeckState(deckId);
await saveResponseAndReturnState(deckId, cardId, response);
```

---

## Data Access

**Repository pattern:** not observed. Storage modules export plain async functions; there are no interfaces separating persistence from callers.

**Local persistence:** `@react-native-async-storage/async-storage`

| Module | Keys / purpose |
|--------|----------------|
| `deckStorage.ts` | Per-deck `deck_state_{deckId}`, `archived_{deckId}` |
| `onboardingStorage.ts` | First-run onboarding flag |
| `metricsStorage.ts` | `AppMetrics` (starts, completions, cross-deck engagement) |
| `localeStorage.ts` | Saved locale |
| `entryRitualStorage.ts` | Entry ritual unlock / evidence |
| `sonicFeedbackStorage.ts` | Sound feedback toggle |
| `userDataReset.ts` | `eraseAllUserData()` — clears user keys for session reset |

**Remote services:** not observed (no `fetch`, GraphQL, or Firebase in `src/`).

**Content vs runtime data:**

- **Authoring:** `src/content/decks/*.json`
- **Runtime:** `src/data/decks/generated.ts` and `generatedEn.ts` (generated; do not hand-edit)
- Regenerate after JSON changes: `npm run generate:decks` from `GapAssessment/`

**Domain types:** `src/types/index.ts` — `Deck`, `Card`, `DeckState`, `CardAnswer`, `AppMetrics`, `ArchivedResult`. Deck JSON fields use Portuguese names (`affirmacao`, `tituloAcao`, `dica`, `passos`) aligned with content files.

---

## Navigation

**Library:** `@react-navigation/native` + `@react-navigation/native-stack` (`createNativeStackNavigator`).

**Configuration:**

- `App.tsx` — `NavigationContainer`, theme, deep-link/preview initial route resolution, notification → `routeEntryRitualReminderResponse`
- `navigation/RootNavigator.tsx` — stack screens and conditional dev/preview routes
- `navigation/types.ts` — `RootStackParamList` and typed `*ScreenProps`

**Routes (production):**

| Route | Screen component | Params |
|-------|------------------|--------|
| `Onboarding` | `OnboardingScreen` | `{ mode?: 'first-run' \| 'review' }` |
| `Home` | `HomeScreen` | `entry`, `reminderToast` |
| `EntryRitual` | `ImprovementCollectionScreen` | `entry?: 'reminder'` |
| `Card` | `CardScreen` | `{ deckId: string }` |
| `Review` | `ReviewScreen` | `{ deckId: string }` |

**Preview-only routes** (gated by env/URL helpers in `navigation/*PreviewRoute.ts`): `EntryRitualPreview`, `ImproveCarouselPreview`, `ReviewLayoutPreview`, `ReviewExpandMotionPreview`.

**Navigation calls:** screens use `navigation.navigate('Card', { deckId })`, `navigation.goBack()`, etc., with props typed from `navigation/types.ts`.

**Auth guarding:** not observed (offline local app).

**Initial route:** resolved in `App.tsx` from onboarding flag, web path, and preview availability before rendering `RootNavigator`.

---

## Dependency Injection

**DI container:** not observed.

**Composition:**

- Providers nested in `App.tsx`: `SafeAreaProvider` → `LocaleProvider` → `SonicFeedbackProvider` → `AppSessionProvider` → `NavigationContainer` → `RootNavigator`
- Screens import storage and data functions directly (no injectable abstractions)

---

## UI and Design System

**Tokens:** `theme/tokens.ts` (`COLORS`, `SPACING`, `TYPE_SCALE`, `FONT_FAMILIES`, …)

**Layout:** `theme/layout.ts` — web max-width, frame styles, safe-area helpers

**Per-deck theming:** `theme/deckThemes.ts` — `getDeckTheme(deckId)`, accent/surface styles

**Shared components:** prefer `components/ui/` barrel (`index.ts`) for buttons, cards, headers, progress — aligns with `DESIGN.md` / `DESIGN.json` at repo root.

**Motion:** Reanimated 4 + Gesture Handler; prefer transform/opacity over layout animation (see `.agents/skills/vercel-react-native-skills`).

---

## Internationalization

- Locales: `pt-BR` (default), `en` (`i18n/types.ts`)
- `LocaleProvider` loads saved locale or device/startup override
- UI strings: `i18n/translations.ts` via `t(key, params?)`
- Deck copy: separate generated modules per locale in `data/decks/`

---

## Testing

**Runner:** Jest with `jest-expo` preset (`GapAssessment/package.json`).

**Conventions:**

- File suffix: `*.test.ts` / `*.test.tsx`
- Location: `__tests__/` adjacent to source
- Critical path: `npm run test:critical` — `criticalPath.test.tsx` + `storage/__tests__`
- Screen tests often use a local harness with mock navigation instead of full `NavigationContainer`
- Common mocks: `useReducedMotionPreference`, `useAppSession`, `AsyncStorage`

**Release checks:** `npm run release:check` (typecheck + critical tests + `expo install --check`)

---

## Build and Platforms

| Target | Entry / notes |
|--------|----------------|
| iOS / Android | `expo run:ios` / `expo run:android`; native projects under `GapAssessment/android/` |
| Web | `expo start --web`, `build:web`, width constraints in `theme/layout.ts` |
| Deck content CI | `generate:decks` must run when `content/decks/*.json` changes |

---

## Key Conventions

| Topic | Convention |
|-------|------------|
| File naming | PascalCase for components/screens (`HomeScreen.tsx`, `AppButton.tsx`); camelCase for utilities/storage (`deckStorage.ts`) |
| Screen exports | Named export matching filename: `export function HomeScreen` |
| Route types | `RootStackParamList` in `navigation/types.ts`; per-screen `*ScreenProps` aliases |
| Card identity | Stable `card.id` in content JSON — used in `DeckState.answers`, not carousel index |
| Storage keys | Functions like `DECK_STATE_KEY(deckId)` — never hardcode key strings in screens |
| Lists | `FlatList` on Home catalog; virtualize for long lists per RN skills |
| Pressables | `Pressable` from `react-native` or `react-native-gesture-handler` in scroll contexts |
| Conditional render | Avoid `{count && <Text>}` when `count` can be `0` — use ternary or `!!count` |
| Preview hubs | Under `screens/reviewLayouts/`, `screens/reviewExpandMotion/` — dev-only entry via URL flags |

---

## Related Documentation

| File | Role |
|------|------|
| `CONTEXT.md` | Product terminology and behavioral rules |
| `PRODUCT.md` | Users, purpose, anti-references |
| `DESIGN.md` / `DESIGN.json` | Visual and component standards |
| `AGENTS.md` | AI coding behavior and restricted paths |
| `openspec/` | Active change specs (not `changes/archive/` unless asked) |

When adding code, place it in the layer that matches the table above, reuse `components/ui/` for new shared controls, persist only through `storage/`, and regenerate deck data after editing JSON under `content/decks/`.
