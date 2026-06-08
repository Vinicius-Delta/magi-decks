# MAGI Decks Google Play Screenshots

This repo root now contains a standalone Next.js screenshot editor project for generating the Google Play marketing screenshots for `MAGI Decks`.

The mobile product implementation still lives in `GapAssessment/`. This root project is only for marketing screenshot composition and export.

## Current scope

- Google Play only
- Android phone only
- Locales: `en`, `pt-BR`
- 6 seeded slides
- Copy derived from `PRODUCT.md` and `CONTEXT.md`
- No tablet decks
- No feature graphic

## Quick start

```bash
bun install
bun dev
```

Then open the URL printed by Next.js, usually `http://localhost:3000`.

## Automated source captures

The raw app screenshots can now be generated from the web app with Playwright:

```bash
cd GapAssessment
npm run capture:web:screenshots
```

That command writes PNGs into `public/screenshots/android/phone/en/` and `public/screenshots/android/phone/pt-BR/` for the screenshot editor to use.

## Seeded narrative

1. Find what to fix before the next application
2. Review resume, portfolio, and LinkedIn in one flow
3. Complete a fast, finite diagnostic in 10 to 15 minutes
4. See only the points that still need work
5. Turn flagged cards into one clear next focus
6. Keeps progress on device and nowhere else

## Required assets

The project is scaffolded before final assets exist, so these are still missing:

- Final Play Store icon PNG for `MAGI Decks`
- Real Android phone screenshots from the app

Expected screenshot paths:

- `public/screenshots/android/phone/en/01-home.png`
- `public/screenshots/android/phone/en/02-curriculo.png`
- `public/screenshots/android/phone/en/03-portfolio.png`
- `public/screenshots/android/phone/en/04-card-flow.png`
- `public/screenshots/android/phone/en/05-review-summary.png`
- `public/screenshots/android/phone/en/06-entry-ritual.png`
- `public/screenshots/android/phone/en/07-offline.png`
- `public/screenshots/android/phone/pt-BR/01-home.png`
- `public/screenshots/android/phone/pt-BR/02-curriculo.png`
- `public/screenshots/android/phone/pt-BR/03-portfolio.png`
- `public/screenshots/android/phone/pt-BR/04-card-flow.png`
- `public/screenshots/android/phone/pt-BR/05-review-summary.png`
- `public/screenshots/android/phone/pt-BR/06-entry-ritual.png`
- `public/screenshots/android/phone/pt-BR/07-offline.png`

## Notes

- `app-store-screenshots.json` is the canonical project state file.
- `src/lib/defaults.ts` matches the seeded `MAGI Decks` project so reset uses the same Android-only deck.
- The editor is configured with `connectedCanvas: true`, but the seeded deck avoids dependence on cross-screen compositions until real screenshots are in place.
- The current copy intentionally avoids coaching, AI-writer, course, or job-tracker language.
