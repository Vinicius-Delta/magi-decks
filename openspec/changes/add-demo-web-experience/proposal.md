## Why

MAGI Decks needs a public web demo that communicates the product loop quickly without changing the production mobile app or using dev-only preview routes. The demo should let prospective users run a short diagnostic, see meaningful outcomes, and move toward the full mobile app.

## What Changes

- Add a separate `DemoWeb/` Next.js app for the public Demo Web Experience.
- Port the full app visual UI, animation, Sonic Feedback, and interaction feel into the demo so it feels like the same MAGI Decks experience, not a separate marketing site.
- Provide a bilingual demo experience in English and Brazilian Portuguese, defaulting to English.
- Use one demo-only 6-Card Demo Deck for a Job-Search Materials Snapshot: 2 resume checks, 2 portfolio checks, and 2 LinkedIn checks.
- Keep demo progress and locale session-only; refresh or reopen starts clean.
- Route users through a brief `Sorting your answers...` transition after the final Card.
- Show a Review Summary with full-app-style expandable steps only when one or more Cards are flagged for improvement.
- Show Demo Focus Lens Reveal on both flagged and no-gap paths, revealing the appropriate CTA in place.
- Use distinct CTA labels for flagged and no-gap endings while allowing both to share one configurable full-app URL.

## Capabilities

### New Capabilities

- `demo-web-experience`: Defines the separate public web demo app, demo content, session-only flow, Review Summary behavior, Demo Focus Lens Reveal, and CTA endings.

### Modified Capabilities

- None.

## Impact

- New app area: `DemoWeb/`.
- Likely files during implementation: `DemoWeb/package.json`, `DemoWeb/next.config.*`, `DemoWeb/tsconfig.json`, `DemoWeb/src/app/**`, `DemoWeb/src/components/**`, `DemoWeb/src/content/**`, and `DemoWeb/src/lib/**`.
- Full-app parity references: `DESIGN.md`, `DESIGN.json`, `GapAssessment/src/theme/tokens.ts`, `GapAssessment/src/theme/deckThemes.ts`, `GapAssessment/src/components/ui/`, production `GapAssessment` screens, `docs/sonic-feedback-handoff.md`, and active sound assets.
- Existing production app boundary: `GapAssessment/` remains unchanged except for possible documentation references; the demo must not use production `AsyncStorage`, production navigation, or dev-only preview routes.
- Existing root screenshot-editor boundary: root Next.js screenshot editor remains separate and must not become the demo app.
- Product constraints: local-only behavior, no backend, no auth, no cloud sync, no global store, no fake AI/backend analysis, and no coaching/course positioning.
