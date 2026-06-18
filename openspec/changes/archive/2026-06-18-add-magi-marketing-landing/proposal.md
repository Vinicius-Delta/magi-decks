## Why

MAGI Decks needs a standalone marketing landing page that positions the product as an objective diagnostic instrument and drives traffic into the interactive demo. The prior handoff (`docs/public-website/`) assumed a new `marketing-site/` app that would translate `GapAssessment/variant-preview.html` into React. That assumption is stale: a working Next.js app already exists at `DemoWeb/` with a fully interactive demo (`<DemoExperience/>`, phases `intro → cards → sorting → review → focus-lens`) built in hand-authored CSS that mirrors the design tokens. Translating the static HTML into a second app would be duplicate work and would force the demo behind an iframe, breaking the core requirement that the demo "emerges from the page background" without a visible seam.

Building the landing inside the existing `DemoWeb/` app reuses the demo as-is, shares one token system and one deploy, and makes the seamless handoff trivial.

## What Changes

- Add a cinematic marketing landing as the root route (`/`) of the existing `DemoWeb/` app.
- Move the current interactive demo render from `/` to a dedicated `/demo` route, keeping `<DemoExperience/>` logic unchanged.
- Add three marketing sections composed into one continuous scroll: Cinematic Hero (Section A), Typographic Scroll-Telling narrative (Section B), and Seamless Demo Handoff (Section C).
- Add a skip-to-demo control in the hero for returning visitors who do not want to scroll the full narrative.
- Make the landing dual-language (EN / PT-BR), matching the demo's locales, with an EN/PT-BR toggle and bilingual marketing copy.
- Carry the landing's language selection into the demo by adding a single optional `initialLocale` prop to `DemoExperience` (additive, defaults to `'en'`).
- Add `framer-motion` to `DemoWeb/` for scroll-linked orchestration.
- Use the existing warm-paper light token system for all marketing surfaces so the demo boundary disappears; do not introduce dark mode, Tailwind, or WebGL.
- Preserve `useReducedMotionPreference()` handling across all new motion.

## Capabilities

### New Capabilities

- `magi-marketing-landing`: Defines the marketing landing experience inside `DemoWeb/`, its route structure, the three-section scroll narrative, the seamless demo handoff contract, and the visual/motion constraints.

### Modified Capabilities

- Demo web experience: relocated by route (`/` -> `/demo`) and extended with one additive, optional `initialLocale` prop so the landing can seed the demo's language. No phases, drag logic, or card/review copy change.

## Impact

- Affected app area: `DemoWeb/` (Next.js 15, React 19) routing, components, and styles.
- Likely files during implementation: `DemoWeb/package.json`, `DemoWeb/src/app/layout.tsx`, `DemoWeb/src/app/page.tsx`, new `DemoWeb/src/app/demo/page.tsx`, new `DemoWeb/src/components/marketing/{Hero,Narrative,DemoHandoff}.tsx`, and new marketing styles (`DemoWeb/src/app/marketing.css` or additions to `globals.css`).
- Reused as-is: `designSystem.ts` tokens, `useReducedMotionPreference.ts`. `DemoWeb/src/components/DemoExperience.tsx` and `demoTypes.ts` gain only an optional `initialLocale` prop.
- Product constraints: diagnostic, objective tone; no SaaS buzzwords ("supercharge", "seamless"); warm-paper palette only; Work Sans only; no backend, auth, analytics, or cloud sync.
- Out of scope: changing demo phases/drag logic/card/review copy, deploying a separate app, dark-mode variants, Tailwind adoption, WebGL, and copy beyond the approved bilingual narrative.
