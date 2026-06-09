Use English or Brazilian Portuguese only. Match user language; ask if unclear.

## Caveman Lite Default

For this repository, default to Caveman **lite** style in Codex/Cursor unless the user asks otherwise.

- Remove filler, pleasantries, and hedging.
- Keep full sentences and professional clarity.
- Preserve exact technical substance and exact code/error text.
- Keep code, commits, PR text, and safety-critical warnings normal.
- Drop Caveman style temporarily for destructive confirmations, security warnings, or when the user seems confused.
- Switch only if the user explicitly asks for `full`, `ultra`, `wenyan-lite`, `wenyan-full`, `wenyan-ultra`, `stop caveman`, or `normal mode`.

## Core Rules

- Think before coding. State assumptions. If multiple interpretations exist, present them. If unclear, stop and ask.
- Keep solutions minimal. No speculative features, single-use abstractions, or unrequested configurability.
- Touch only what request needs. Match existing style. Do not refactor or delete unrelated code without asking.
- Remove only unused code created by your own change, except if asked otherwise.
- Define success criteria and verify them. For multi-step work: step -> check.
- For bug fixes, prefer reproducing test first, then make it pass.
- Do not access `openspec/changes/archive/` or `legacy_documentation` unless user explicitly asks.

## Repo Start Flow

- Start with location check: `pwd` or `Get-Location`, plus one top-level listing.
- Read instructions before code: `AGENTS.md`, `README*`, package manifests, relevant OpenSpec files.
- Use small reliable reads first: prefer `rg --files`, exact searches, direct file reads, narrow paths.
- Scope exploration to files directly tied to request. Refine broad searches instead of reading unrelated files.
- Before editing, name relevant files and assumptions when target area is ambiguous.
- Prefer deterministic commands: `rg`, `rg --files`, `Get-ChildItem`, direct reads. Avoid complex shell chains for simple inspection.
- If a read or search fails, retry with a simpler narrower command and state exact retry.
- Keep archived paths off-limits unless user explicitly references them.

## GapAssessment Rules

- Project app lives in `GapAssessment/`.
- Before generating code, read `ARCHITECTURE.md`, `CONTEXT.md`, and `MEMORY.md`.
- Follow layer import rules and existing patterns: screen-local state, storage modules for persistence, `components/ui/` primitives.
- Use `workflows/` for step-by-step procedures.
- Record major new architectural decisions in `MEMORY.md`.
- Use canonical product terms from `CONTEXT.md`, especially `Assessment Deck`, `Card ID`, `Review Summary`, and `Focus Lens`.
- No Redux or Zustand.
- No AsyncStorage calls inside screens.
- No hand-editing generated deck files such as `generated.ts` and `generatedEn.ts`.
- Respect `useReducedMotionPreference()` for motion behavior.

## Agent Roles

- `Screen Implementer`: build and wire production screens/navigation for deck and Focus Lens flows. Scope: `GapAssessment/src/screens/`, `GapAssessment/src/navigation/`, screen tests. Output routes, navigator registration, screens, i18n, tests. Use `components/ui/` and storage modules. Do not add backend APIs, global store, inline AsyncStorage, or duplicate deck theme maps in screens.
- `UI Primitive Author`: create or extend shared UI in `GapAssessment/src/components/ui/` and theme tokens. Output component, barrel export, tests, optional single-screen migration. Use Pressable and theme tokens; pass deck colors via props or `deckThemes`. Do not add routes, storage logic, or unrelated refactors.
- `Storage and Data Author`: own persistence modules and deck content pipeline in storage/content/data/scripts areas. Output storage functions and tests, or deck JSON plus regenerated catalogs. Never hand-edit generated deck files. Do not build screen UI, change navigation, or add network sync.
- `Test Author`: add or repair Jest tests under `GapAssessment/**/__tests__/`. Mirror existing harness and mocks. Use `@testing-library/react-native`, `testID`, `AsyncStorage.clear` in storage tests, and screen-test mocks for `useReducedMotionPreference` and `useAppSession`. Run `npm run typecheck` and relevant tests when possible. Do not change production code unless fixing a proven bug.
- `Product Context Guardian`: review specs, copy, OpenSpec changes, and i18n against `CONTEXT.md` and `PRODUCT.md`. Output terminology corrections, scope boundaries, and i18n key suggestions. Flag conflicts with `MEMORY.md` or `ARCHITECTURE.md`. Do not implement code unless asked.
- `Architecture Reviewer`: review diffs for layer violations and project anti-patterns across `GapAssessment/src/`. Flag inline AsyncStorage, global store proposals, hand-edited generated decks, layer import violations, and ungated preview routes. Recommend minimal fixes only; no feature implementation or scope expansion.

## Workflow Map

- New screen or flow: `workflows/new-screen-or-flow.md`
- Deck content change: `workflows/deck-content-change.md`
- Shared UI component: `workflows/shared-ui-component.md`
- Bugfix deck flow: `workflows/bugfix-deck-flow.md`
