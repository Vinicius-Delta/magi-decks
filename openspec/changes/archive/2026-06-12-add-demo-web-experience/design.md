## Context

The repo currently contains two separate web-relevant surfaces: `GapAssessment/`, the production Expo React Native app with web support, and the root Next.js screenshot editor for Google Play marketing assets. The Demo Web Experience is a new public product surface and must stay separate from both: it is not a production mobile route, not a dev preview, and not a screenshot composition tool.

## Goals / Non-Goals

**Goals:**

- Create a separate `DemoWeb/` Next.js app with its own package boundary and scripts.
- Provide a short bilingual diagnostic path that defaults to English and supports Brazilian Portuguese.
- Keep all demo progress and locale state in memory for the current browser session only.
- Port the MAGI product language, visual UI, animation, Sonic Feedback, and interaction feel from the full app without importing production Expo navigation or storage.
- Represent the full product loop through Cards, flagged Review Summary, and Demo Focus Lens Reveal.

**Non-Goals:**

- Do not add a `/demo` route inside `GapAssessment/`.
- Do not modify production Assessment Deck content or generated deck modules.
- Do not persist demo progress to `AsyncStorage`, `localStorage`, cookies, a backend, or analytics.
- Do not use production Focus Lens Daily Focus Lock, Focus Reminder, countdown, or Next Focus selection.
- Do not merge the demo into the root Play Store screenshot editor.

## Decisions

- **Use `DemoWeb/` as a separate Next.js app.** This follows ADR `docs/adr/0001-separate-next-demo-web-app.md`: isolation is more important than maximum code reuse because the demo has different routing, progress, and CTA behavior from the production app.
- **Use demo-local content modules.** The Demo Deck is its own 6-Card Job-Search Materials Snapshot. It should not be generated into `GapAssessment/src/data/decks/` or appear in the production Deck Catalog.
- **Use full-app parity as the visual and sensory bar.** `DemoWeb/` should recreate the production app's warm paper canvas, Work Sans typography, card stacks, decision buttons, deck tints, Review Summary accordion, Focus Lens facedown reveal, motion timing, reduced-motion behavior, and Sonic Feedback cues with web-native components. The source references are `DESIGN.md`, `DESIGN.json`, `GapAssessment/src/theme/tokens.ts`, `GapAssessment/src/theme/deckThemes.ts`, `GapAssessment/src/components/ui/`, production screen behavior, and `docs/sonic-feedback-handoff.md`.
- **Use component-level session state.** The flow can be modeled with local React state: intro, card index, answers, sorting, review, Focus Lens pre-reveal, and Focus Lens revealed. A refresh or reopen starts fresh.
- **Use one shared full-app URL config.** Both primary CTA labels may point to the same configured URL, because the labels carry different meaning while the target can remain one destination.
- **Keep Demo Focus Lens Reveal demo-specific.** It uses a facedown card and `Reveal next step` action, then replaces the card in place with the final CTA copy. It does not select a Card.

## Risks / Trade-offs

- **Risk: demo drifts from production terminology** -> Use `CONTEXT.md` glossary terms and avoid coaching/course/AI-writer language.
- **Risk: separate app drifts from the full app feel** -> Treat production `GapAssessment` UI, motion, and Sonic Feedback as the acceptance reference; verify the demo side-by-side against the full app on web.
- **Risk: separate app duplicates styling work** -> Duplicate only the minimal web-native component set needed for parity, with token values and behavior copied from full-app source references.
- **Risk: users interpret no-gap as certification** -> Use “No obvious gaps in the quick scan” and mention that the full app goes deeper.
- **Risk: Focus Lens feels like a gimmick in a short demo** -> Make it reveal the next-step CTA instead of repeating a flagged Card.
- **Risk: package boundaries become confusing** -> Give `DemoWeb/` its own `package.json` and scripts, and leave the root Next screenshot editor untouched.
