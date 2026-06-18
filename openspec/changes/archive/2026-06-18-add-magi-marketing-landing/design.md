## Context

`DemoWeb/` is a Next.js 15.0.3 / React 19 RC app. It currently renders the interactive demo directly at the root route:

- `DemoWeb/src/app/page.tsx` renders `<DemoExperience/>` inside `<main className="demo-page">`.
- `DemoWeb/src/components/DemoExperience.tsx` is a self-contained client component with phases `intro → cards → sorting → review → focus-prereveal → focus-revealed`, pointer-drag card sorting, and a `getFullAppUrl()` CTA.
- Styling is hand-authored CSS (`DemoWeb/src/app/globals.css`, ~1490 lines) driven by design tokens in `DemoWeb/src/lib/designSystem.ts`, which mirrors `DESIGN.md` / `GapAssessment/src/theme/tokens.ts`. There is no Tailwind and no animation library.
- `useReducedMotionPreference()` already gates motion in the demo.

The marketing handoff docs (`docs/public-website/handoff_magi_marketing.md`, `implementation_plan.md`, `reference_analysis.md`) specify a three-part cinematic structure (Hero → Scroll-Telling → Embedded Demo), reference Endel and Hourly App, and require the demo to feel like it emerges from the page rather than an iframe.

Resolved direction (this change): build the landing inside `DemoWeb/`, use Framer Motion, keep the warm-paper light palette, and ship the approved three-step narrative copy.

## Goals / Non-Goals

**Goals:**

- Add a high-polish, cinematic landing as the root route of `DemoWeb/`.
- Drive users into the existing interactive demo without a visible boundary.
- Keep `<DemoExperience/>` behavior unchanged; relocate it to `/demo`.
- Express the problem narrative with the approved scroll-locked copy.
- Honor reduced-motion preferences and the warm-paper token system.

**Non-Goals:**

- Do not modify demo phases, drag logic, or copy inside `DemoExperience`.
- Do not create a separate `marketing-site/` app or embed via iframe.
- Do not adopt Tailwind, dark mode, or WebGL.
- Do not translate `variant-preview.html`; the React demo supersedes it.
- Do not add backend, auth, analytics, or cloud sync.

## Decisions

### Decision: Build the landing inside DemoWeb, not a separate app

The landing SHALL be added as routes/components within the existing `DemoWeb/` app. This reuses `<DemoExperience/>` directly, shares one token system and one deploy, and makes the seamless handoff a same-document transition.

Alternative considered: a new `marketing-site/` app embedding the demo by link/iframe (the original plan). Rejected because it duplicates the demo, splits deploys, and an iframe breaks the "demo emerges from the page" requirement.

### Decision: Move the demo to `/demo`, make `/` the landing

`DemoWeb/src/app/page.tsx` SHALL render the marketing landing. The current demo render SHALL move to `DemoWeb/src/app/demo/page.tsx`, preserving a direct route to the demo for sharing and testing.

Alternative considered: keep the demo at `/` and put marketing at `/welcome`. Rejected because the landing is the product-led entry point and should own the root URL.

### Decision: Use Framer Motion for scroll orchestration

The marketing sections SHALL use `framer-motion` (`useScroll`, `useTransform`, and scroll-linked opacity/scale) for the hero fade-in, the scroll-locked narrative, and the demo entrance. A React 19-compatible version SHALL be used.

Alternative considered: native CSS scroll-driven animations (`animation-timeline`). Rejected for this change because cross-browser support is still uneven and the pinned multi-statement orchestration is more reliable in Framer Motion. CSS-only remains a possible later optimization.

### Decision: Keep the warm-paper light palette

All marketing surfaces SHALL use existing tokens (`canvas #FAF3EA`, `ink #2A231E`, `ember #93AD8F`, `paper-burn #F4EEE7`) and Work Sans. The demo and landing SHALL share the same background so the Section C boundary is invisible.

Alternative considered: a dark Endel-style hero clearing into the light demo. Rejected because the binding handoff constraint is "do not force dark mode; use existing app tokens," and a palette change at the handoff would reintroduce a visible seam.

### Decision: Treat `<DemoExperience/>` as near-closed, with one additive locale prop

Section C SHALL wrap and reveal `<DemoExperience/>` but SHALL NOT change its internal phases, drag logic, or copy. Scroll-linked entrance animation SHALL be applied to a container around it, not inside it.

The single allowed modification is additive: `DemoExperience` MAY accept an optional `initialLocale?: DemoLocale` prop (default `'en'`) used only to seed its existing `locale` state, so the landing's language carries into the demo (see dual-language decision). This SHALL NOT alter phases, drag logic, card/review copy maps, or any other behavior. `resetDemo` MAY reset to `initialLocale` instead of the hardcoded `'en'`.

Alternative considered: refactor `DemoExperience` to expose scroll hooks or a fully controlled locale. Rejected as larger than needed; a single optional, defaulted prop keeps the change low-risk and backward compatible.

### Decision: Approved three-step narrative copy

Section B SHALL render exactly these scroll-locked statements, in order:

1. "You are guessing why you got rejected. Modifying your portfolio based on silence."
2. "Following subjective advice. Tweaking colors instead of structure."
3. "Stop guessing. Run the diagnostic."

The copy SHALL keep the diagnostic, objective tone and SHALL NOT use SaaS buzzwords. These are the English strings; the PT-BR equivalents SHALL convey the same diagnostic tone (see dual-language decision).

### Decision: Skip-to-demo control lives in the hero

The hero (Section A) SHALL include a visible control that jumps straight to the interactive demo, for returning visitors who do not want to scroll the full narrative. The control SHALL route to the demo handoff/`/demo` and SHALL NOT bypass or alter demo behavior.

Alternative considered: rely on scrolling only. Rejected because returning users should not have to re-scroll the narrative each visit.

### Decision: Landing is dual-language (EN / PT-BR) and syncs into the demo

The landing SHALL support both `en` and `pt-BR`, matching the demo's locales (`DemoLocale = 'en' | 'pt-BR'`). All marketing copy (headline, narrative statements, skip/CTA labels) SHALL be provided in both languages, and the landing SHALL expose an EN/PT-BR toggle consistent with the demo's existing toggle. Marketing copy SHOULD live in a typed `Record<DemoLocale, ...>` map mirroring `DEMO_COPY`.

The landing's selected language SHALL carry into the demo via the optional `initialLocale` prop on `DemoExperience`. A single shared locale source (lifted to the landing or a small context) SHALL drive both the marketing copy and the demo's seed locale, so a visitor who picks PT-BR sees the demo start in PT-BR.

Alternative considered: independent landing/demo locale. Rejected per product decision — language must be consistent across the whole experience.

### Decision: Approved PT-BR narrative copy

The PT-BR equivalents of the approved English strings are:

- Headline: EN "The Audit." -> PT-BR "A Auditoria."
- Statement 1: "Você está adivinhando por que foi rejeitado. Mudando seu portfólio com base no silêncio."
- Statement 2: "Seguindo conselhos subjetivos. Ajustando cores em vez de estrutura."
- Statement 3: "Pare de adivinhar. Rode o diagnóstico."

These preserve the diagnostic, objective tone and avoid SaaS buzzwords. Skip/CTA labels SHALL be localized consistently (e.g. EN "Skip to demo" -> PT-BR "Ir para a demo").

## Risks / Trade-offs

- Framer Motion + React 19 RC compatibility -> pin a known-compatible version and run `npm run check` after install.
- Scroll pacing can feel too fast or too slow -> tune scroll distances during manual review against the Endel/Hourly references.
- Relocating the demo route could break existing links/bookmarks to `/` -> document the new `/demo` route and keep the demo reachable.
- Adding marketing CSS could regress demo styling if globals collide -> scope marketing styles (separate file or prefixed classes) and verify the demo visually after changes.
- Reduced-motion users must still get a coherent narrative -> provide non-animated fallbacks (static reveal) for every scroll-linked effect.

## Migration Plan

1. Add `framer-motion` to `DemoWeb/package.json` and install.
2. Move the current demo render to `DemoWeb/src/app/demo/page.tsx`.
3. Build `Hero`, `Narrative`, and `DemoHandoff` marketing components.
4. Compose them into the new `DemoWeb/src/app/page.tsx`.
5. Add scoped marketing styles and update `layout.tsx` metadata.
6. Run `npm run check` (typecheck + build) from `DemoWeb/`.
7. Run `npm run dev`, verify scroll pacing, palette fidelity, the invisible demo boundary, and reduced-motion fallbacks.

Rollback is simple: restore the demo render at `/` and remove the marketing route/components and the `framer-motion` dependency. No user data is involved.

## Open Questions

- None blocking. Headline ("The Audit." / "A Auditoria.") and the three statements are approved in both languages; locale sync into the demo is approved via the `initialLocale` prop.
