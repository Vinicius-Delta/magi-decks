## 1. App Boundary and Setup

- [x] 1.1 Create `DemoWeb/` as a separate Next.js app with its own `package.json`, TypeScript config, Next config, and app entry files.
- [x] 1.2 Add demo scripts for local development, typecheck, lint or equivalent static checks, and production build.
- [x] 1.3 Keep `GapAssessment/` production navigation and the root screenshot editor unchanged except for optional documentation references.
- [x] 1.4 Add a configurable full-app CTA URL for Demo Web primary CTAs.
- [x] 1.5 Inventory full-app parity references: `DESIGN.md`, `DESIGN.json`, `GapAssessment/src/theme/tokens.ts`, `GapAssessment/src/theme/deckThemes.ts`, `GapAssessment/src/components/ui/`, production Home/Card/Review/Focus Lens screens, `docs/sonic-feedback-handoff.md`, and active sound assets.

## 2. Demo Content and Localization

- [x] 2.1 Add demo-local content for the 6-Card Job-Search Materials Snapshot: 2 resume checks, 2 portfolio checks, and 2 LinkedIn checks.
- [x] 2.2 Add English and Brazilian Portuguese demo UI copy, defaulting to English.
- [x] 2.3 Implement a session-only language toggle that does not persist locale after refresh or reopen.
- [x] 2.4 Verify Card IDs remain stable across English and Brazilian Portuguese content.

## 3. Demo Flow State

- [x] 3.1 Implement session-only flow state for intro, Cards, answers, sorting, Review Summary, Demo Focus Lens pre-reveal, and Demo Focus Lens revealed states.
- [x] 3.2 Implement answer handling for already-done and flagged-for-improvement responses without using `AsyncStorage`, `localStorage`, cookies, backend APIs, or production deck storage.
- [x] 3.3 Route from the sixth Card to a brief transition that shows only `Sorting your answers...`.
- [x] 3.4 Route flagged outcomes to Review Summary and no-gap outcomes directly to Demo Focus Lens Reveal.

## 4. Demo Screens and Components

- [x] 4.1 Build the intro and 6-Card diagnostic surfaces with full-app visual parity: warm paper canvas, Work Sans typography, token colors, stacked paper treatment, deck tints, decision button semantics, and responsive app-frame proportions.
- [x] 4.2 Build flagged Review Summary with only flagged Cards and full-app-style expandable steps.
- [x] 4.3 Add `Open Focus Lens` as the Review Summary action into Demo Focus Lens Reveal.
- [x] 4.4 Build Demo Focus Lens Reveal with facedown card, title `Focus Lens`, body `Reveal the next step from this quick scan.`, and action `Reveal next step`.
- [x] 4.5 Replace the facedown card in place with the flagged or no-gap CTA copy after reveal.
- [x] 4.6 Ensure Demo Focus Lens Reveal does not include Daily Focus Lock, Focus Reminder, countdown, or production Next Focus selection behavior.
- [x] 4.7 Port full-app-equivalent animation behavior for Card transitions, sorting, Review Summary expansion, and Demo Focus Lens Reveal, including reduced-motion-safe fallbacks.
- [x] 4.8 Port full-app Sonic Feedback behavior for matching major committed transitions and keep silent moments silent: per-card answers, Review Summary expansion, language changes, and restart.

## 5. CTA Endings

- [x] 5.1 Implement flagged-path CTA copy: `You found what needs work.`, body `This quick scan surfaced gaps worth improving. The full app checks your resume, portfolio, and LinkedIn in deeper, separate Assessment Decks.`, primary `Get the full mobile app`, secondary `Restart demo`.
- [x] 5.2 Implement no-gap CTA copy: `No obvious gaps in the quick scan.`, body `That means the six demo checks passed. The full app goes deeper across separate resume, portfolio, and LinkedIn Assessment Decks before your next application.`, primary `Run the full audit`, secondary `Restart demo`.
- [x] 5.3 Wire both primary CTAs to the configurable full-app URL.
- [x] 5.4 Wire `Restart demo` to clear current-session answers and return to the initial demo state.

## 6. Verification

- [x] 6.1 Run Demo Web static checks and production build.
- [x] 6.2 Browser-test the flagged path: answer at least one Card as needs work, verify sorting, Review Summary, expandable steps, Demo Focus Lens Reveal, flagged CTA, primary CTA, and restart.
- [x] 6.3 Browser-test the no-gap path: answer all Cards as already done, verify sorting, direct Demo Focus Lens Reveal, no-gap CTA, primary CTA, and restart.
- [x] 6.4 Browser-test English and Brazilian Portuguese rendering across intro, Cards, sorting, Review Summary, Demo Focus Lens Reveal, and CTA endings.
- [x] 6.5 Refresh during or after the demo and verify progress and locale reset to the initial English state.
- [x] 6.6 Compare Demo Web side-by-side with production `GapAssessment` web surfaces and verify visual UI, animation, sound, and interaction feel match the full app experience.
- [x] 6.7 Verify browser reduced-motion behavior keeps all animated demo states usable without decorative motion.
