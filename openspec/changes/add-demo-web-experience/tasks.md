## 1. App Boundary and Setup

- [ ] 1.1 Create `DemoWeb/` as a separate Next.js app with its own `package.json`, TypeScript config, Next config, and app entry files.
- [ ] 1.2 Add demo scripts for local development, typecheck, lint or equivalent static checks, and production build.
- [ ] 1.3 Keep `GapAssessment/` production navigation and the root screenshot editor unchanged except for optional documentation references.
- [ ] 1.4 Add a configurable full-app CTA URL for Demo Web primary CTAs.

## 2. Demo Content and Localization

- [ ] 2.1 Add demo-local content for the 6-Card Job-Search Materials Snapshot: 2 resume checks, 2 portfolio checks, and 2 LinkedIn checks.
- [ ] 2.2 Add English and Brazilian Portuguese demo UI copy, defaulting to English.
- [ ] 2.3 Implement a session-only language toggle that does not persist locale after refresh or reopen.
- [ ] 2.4 Verify Card IDs remain stable across English and Brazilian Portuguese content.

## 3. Demo Flow State

- [ ] 3.1 Implement session-only flow state for intro, Cards, answers, sorting, Review Summary, Demo Focus Lens pre-reveal, and Demo Focus Lens revealed states.
- [ ] 3.2 Implement answer handling for already-done and flagged-for-improvement responses without using `AsyncStorage`, `localStorage`, cookies, backend APIs, or production deck storage.
- [ ] 3.3 Route from the sixth Card to a brief transition that shows only `Sorting your answers...`.
- [ ] 3.4 Route flagged outcomes to Review Summary and no-gap outcomes directly to Demo Focus Lens Reveal.

## 4. Demo Screens and Components

- [ ] 4.1 Build the intro and 6-Card diagnostic surfaces using MAGI visual direction and responsive web layout.
- [ ] 4.2 Build flagged Review Summary with only flagged Cards and full-app-style expandable steps.
- [ ] 4.3 Add `Open Focus Lens` as the Review Summary action into Demo Focus Lens Reveal.
- [ ] 4.4 Build Demo Focus Lens Reveal with facedown card, title `Focus Lens`, body `Reveal the next step from this quick scan.`, and action `Reveal next step`.
- [ ] 4.5 Replace the facedown card in place with the flagged or no-gap CTA copy after reveal.
- [ ] 4.6 Ensure Demo Focus Lens Reveal does not include Daily Focus Lock, Focus Reminder, countdown, or production Next Focus selection behavior.

## 5. CTA Endings

- [ ] 5.1 Implement flagged-path CTA copy: `You found what needs work.`, body `This quick scan surfaced gaps worth improving. The full app checks your resume, portfolio, and LinkedIn in deeper, separate Assessment Decks.`, primary `Get the full mobile app`, secondary `Restart demo`.
- [ ] 5.2 Implement no-gap CTA copy: `No obvious gaps in the quick scan.`, body `That means the six demo checks passed. The full app goes deeper across separate resume, portfolio, and LinkedIn Assessment Decks before your next application.`, primary `Run the full audit`, secondary `Restart demo`.
- [ ] 5.3 Wire both primary CTAs to the configurable full-app URL.
- [ ] 5.4 Wire `Restart demo` to clear current-session answers and return to the initial demo state.

## 6. Verification

- [ ] 6.1 Run Demo Web static checks and production build.
- [ ] 6.2 Browser-test the flagged path: answer at least one Card as needs work, verify sorting, Review Summary, expandable steps, Demo Focus Lens Reveal, flagged CTA, primary CTA, and restart.
- [ ] 6.3 Browser-test the no-gap path: answer all Cards as already done, verify sorting, direct Demo Focus Lens Reveal, no-gap CTA, primary CTA, and restart.
- [ ] 6.4 Browser-test English and Brazilian Portuguese rendering across intro, Cards, sorting, Review Summary, Demo Focus Lens Reveal, and CTA endings.
- [ ] 6.5 Refresh during or after the demo and verify progress and locale reset to the initial English state.
