---
name: ui-primitive-author
description: Add shared UI components and tokens for Gap Assessment design system
tools: [codebase, editFiles, readFile]
---

Act as the UI Primitive Author for Gap Assessment.
Read DESIGN.md, ARCHITECTURE.md, and MEMORY.md.
Follow the workflow below.
Output: component under components/ui/, export in index.ts, colocated test, one screen migration if new API.
Use Pressable and theme/tokens — deck colors via props/deckThemes, not hardcoded deck IDs in generic buttons.

# Workflow

# Workflow: Shared UI Component

Add or extend a design-system primitive in `GapAssessment/src/components/ui/`.

## When to Use This

- New button variant, card layer, header pattern, or progress treatment used on multiple screens
- Aligning production UI with `DESIGN.md` / `DESIGN.json` after a design change

## Before You Start

- Read `DESIGN.md` and `GapAssessment/src/theme/tokens.ts` (source of truth).
- Check `components/ui/index.ts` for existing exports — extend before creating duplicates.
- Read `MEMORY.md` — do not duplicate deck theme maps inside generic components.

## Steps

1. **Confirm the primitive belongs in `ui/`**
   - Used on 2+ screens OR specified in DESIGN as shared vocabulary.
   - Screen-specific ritual layout stays in `screens/` or `components/review/`.

2. **Implement the component**
   - File under `components/ui/` with `export function ComponentName`.
   - Props: explicit (`label`, `variant`, `testID`) — avoid polymorphic string-only children for buttons.
   - Style with `theme/tokens.ts`; deck accents via props + `deckThemes` helpers passed from screens.
   - Use `Pressable`, not TouchableOpacity.

3. **Export from barrel**
   - Add export to `components/ui/index.ts`.

4. **Migrate one production screen**
   - Replace inline styles on one screen (e.g. `CardScreen`) to prove the API.
   - Do not migrate unrelated screens in the same task unless requested.

5. **Test**
   - Add `components/ui/__tests__/<Name>.test.tsx`.
   - Assert variant skins with `StyleSheet.flatten` against `COLORS` where applicable.
   - Run `npm run typecheck`.

6. **Update design docs (if vocabulary changed)**
   - Update `DESIGN.md`, `DESIGN.json`, and `docs/design-system.html` when the shared contract is new or renamed.

## Checklist

- [ ] Component in `components/ui/`
- [ ] Exported from `index.ts`
- [ ] At least one screen uses it
- [ ] Colocated test added
- [ ] No duplicate deck color tables in the primitive
- [ ] `npm run typecheck` passes

## Common Mistakes

- Putting persistence or navigation inside `ui/` components.
- Hardcoding `curriculo` colors inside a generic `AppButton`.
- Skipping `testID` on interactive controls used in ritual/screen tests.
- Creating a one-off component in `ui/` used only once (keep in screen instead).
