---
applyTo: "GapAssessment/src/components/ui/**/*.tsx"
---

# UI Component Conventions

Shared primitives in `GapAssessment/src/components/ui/`. Export new public components from `index.ts`.

---

## Structure

- Named function exports: `export function AppButton`.
- Accept `testID` on interactive primitives for tests and rituals.
- Use `Pressable` from `react-native` (not TouchableOpacity).
- Styling from `theme/tokens.ts`; deck-aware visuals use props or helpers from `theme/deckThemes.ts`, not hardcoded deck IDs inside generic buttons.

---

## Variants

- `AppButton` variants: `primary`, `secondary`, `warning`, `decisionYes`, `decisionNo` — match skins asserted in `AppButton.test.tsx`.
- Card primitives (`StackedPaperCard`, `DiagnosticPromptCard`, `DeckSummaryCard`, etc.) live in `cards.tsx` or dedicated files; keep layer structure stable for tests in `cards.test.tsx`.

---

## API shape

- Prefer explicit props (`label`, `variant`, `loading`, `disabled`) over polymorphic string children.
- Compound layout belongs in the screen; primitives stay presentational.

```tsx
<AppButton label={t('card.yes')} variant="decisionYes" onPress={onYes} testID="card-yes" />
```

---

## Tests

- Colocate `__tests__/` next to the component.
- Assert production token colors via `StyleSheet.flatten` when verifying skins (see existing button tests).
