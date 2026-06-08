# Screenshot Asset Checklist

Use this file as the handoff list for the real Android captures and final icon.

## Automated web capture

The repo now includes a Playwright-based web capture flow inside `GapAssessment/`.

Run:

```bash
cd GapAssessment
npm run capture:web:screenshots
```

This starts the Expo web app, captures the planned `en` and `pt-BR` screens, and writes PNGs directly into:

- `public/screenshots/android/phone/en/`
- `public/screenshots/android/phone/pt-BR/`

These are web captures of the app UI, not native Android device screenshots.

## Final icon

- Place the final Play icon at `public/app-icon.png`
- After adding it, set `appIcon` in `app-store-screenshots.json` if you want the editor to render it in layouts that use the icon

## Android phone captures

Capture real app screens from the Expo Android app and save them in both locale folders:

- `public/screenshots/android/phone/en/`
- `public/screenshots/android/phone/pt-BR/`

Expected filenames:

- `01-home.png`
- `02-curriculo.png`
- `03-portfolio.png`
- `04-card-flow.png`
- `05-review-summary.png`
- `06-entry-ritual.png`
- `07-offline.png`

## Suggested capture mapping

- `01-home.png`: deck catalog / home
- `02-curriculo.png`: resume assessment deck
- `03-portfolio.png`: portfolio assessment deck
- `04-card-flow.png`: one representative card flow screen
- `05-review-summary.png`: Review Summary
- `06-entry-ritual.png`: Entry Ritual / next focus surface
- `07-offline.png`: onboarding step 1 privacy/on-device persistence screen
