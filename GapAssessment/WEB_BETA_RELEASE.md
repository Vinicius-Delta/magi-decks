# Web Beta Release

This app is prepared for a browser-first web beta hosted from the `GapAssessment` folder.

## Release check

Run:

```bash
npm run release:web:check
```

This verifies TypeScript, runs the critical-path tests, and exports the production web bundle to `dist/`.

## Preview the exported build

After a successful export, run:

```bash
npm run serve:web
```

Use this to smoke-test the exported bundle before deploying.

## Vercel setup

- Set the Vercel project root directory to `GapAssessment`
- Vercel uses `vercel.json` in this folder
- The production artifact is `dist/`
- SPA rewrites preserve direct loads like `/`, `/en`, and `/pt-BR`
- Vercel project: `magi-decks-web`
- Production URL: https://magi-decks-web.vercel.app

## Deploy

From `GapAssessment/`:

```bash
npm run release:web:check
vercel deploy --prod
```

Preview deployments may require Vercel authentication. Production aliases on `*.vercel.app` stay public.

## Environment variables (Vercel Production)

Set before production deploy if analytics should be enabled. Expo embeds `EXPO_PUBLIC_*` at build time.

| Variable | Required | Notes |
|----------|----------|-------|
| `EXPO_PUBLIC_POSTHOG_KEY` | No | Empty disables analytics |
| `EXPO_PUBLIC_POSTHOG_HOST` | No | Default `https://us.i.posthog.com` |
| `EXPO_PUBLIC_POSTHOG_INTERNAL` | No | Set `false` in production |
| `EXPO_PUBLIC_POSTHOG_DISTINCT_ID` | No | Leave empty in production |

See `.env.example` for local development.

## Scope of this beta

- Browser app only
- No install/PWA requirement in this release
- No offline/service-worker guarantees in this release
