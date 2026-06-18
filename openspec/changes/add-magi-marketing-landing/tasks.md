## 1. Project Setup

- [x] 1.1 Add `framer-motion` (React 19-compatible version) to `DemoWeb/package.json` and install.
- [x] 1.2 Confirm `npm run check` still passes from `DemoWeb/` after the dependency is added.

## 2. Route Restructure

- [x] 2.1 Create `DemoWeb/src/app/demo/page.tsx` rendering the current demo (`<main className="demo-page"><DemoExperience/></main>`).
- [x] 2.2 Replace `DemoWeb/src/app/page.tsx` so the root route renders the marketing landing instead of the demo directly.
- [x] 2.3 Update `DemoWeb/src/app/layout.tsx` metadata (title/description) to reflect the MAGI Decks landing.

## 3. Marketing Sections

- [x] 3.1 Build `DemoWeb/src/components/marketing/Hero.tsx`: 100vh sticky section, subtle technical-grid background, headline fading in like a title card, plus a visible skip-to-demo control that jumps to the demo handoff/`/demo`.
- [x] 3.2 Build `DemoWeb/src/components/marketing/Narrative.tsx`: tall scroll container with sticky text nodes; use Framer Motion `useScroll`/`useTransform` to pin and cross-fade the three approved statements one at a time.
- [x] 3.3 Build `DemoWeb/src/components/marketing/DemoHandoff.tsx`: wrap `<DemoExperience/>` in a scroll-linked container so it emerges from the page background on the same warm-paper canvas, without modifying demo internals.
- [x] 3.4 Compose Hero, Narrative, and DemoHandoff into the landing `page.tsx` as one continuous scroll.

## 3b. Dual-Language Support

- [x] 3b.1 Add bilingual marketing copy as a typed `Record<DemoLocale, ...>` map for `en` and `pt-BR`, using the approved strings: headline "The Audit." / "A Auditoria."; statements as listed in `design.md`; skip/CTA labels (e.g. "Skip to demo" / "Ir para a demo").
- [x] 3b.2 Add landing-level locale state and an EN/PT-BR toggle consistent with the demo's existing toggle; drive all marketing copy from the selected locale.
- [x] 3b.3 Add an optional `initialLocale?: DemoLocale` prop to `DemoExperience` (default `'en'`) that seeds its `locale` state; have `resetDemo` reset to `initialLocale`. Do not change phases, drag logic, or card/review copy.
- [x] 3b.4 Pass the landing's selected locale into `<DemoExperience initialLocale={locale} />` so the demo starts in the same language.

## 4. Styling and Motion

- [x] 4.1 Add scoped marketing styles (new `DemoWeb/src/app/marketing.css` or prefixed classes) using only existing warm-paper tokens and Work Sans.
- [x] 4.2 Ensure the landing and demo share the same background color so the Section C boundary is invisible.
- [x] 4.3 Gate every scroll-linked animation with `useReducedMotionPreference()`, providing a static reveal fallback.
- [x] 4.4 Confirm no SaaS buzzwords appear in marketing copy and the tone stays diagnostic/objective.

## 5. Verification

- [x] 5.1 Run `npm run check` (typecheck + build) from `DemoWeb/` with zero errors.
- [x] 5.2 Run `npm run dev` and verify scroll pacing: hero fade-in, three pinned statements, then demo entrance.
- [x] 5.3 Verify the demo at `/` (via handoff) and at `/demo` (direct) both work, with unchanged demo behavior.
- [x] 5.4 Verify reduced-motion mode shows a coherent static narrative and a reachable demo.
- [x] 5.5 Verify palette/typography fidelity against `DESIGN.md` and that the demo boundary is not visible.
- [x] 5.6 Verify the hero skip-to-demo control jumps straight to the demo.
- [x] 5.7 Verify the EN/PT-BR toggle switches all marketing copy and that both languages read with a diagnostic tone.
- [x] 5.8 Verify that selecting PT-BR on the landing makes the demo start in PT-BR (locale sync via `initialLocale`).
