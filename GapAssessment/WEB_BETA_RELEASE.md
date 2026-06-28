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

### Local smoke checklist

- `/` loads onboarding or home
- `/en` and `/pt-BR` load with the correct locale
- `/dev/focus-lens` does **not** open a preview route in a production export
- Core flow: onboarding → deck → card answer → review summary
- No critical console errors
- If PostHog is configured locally, events appear in the network tab

## Vercel setup

- Set the Vercel project root directory to `GapAssessment`
- Vercel uses `vercel.json` in this folder
- The production artifact is `dist/`
- SPA rewrites preserve direct loads like `/`, `/en`, and `/pt-BR`
- Vercel project: `magi-decks-web`
- Production URL: https://magi-decks-web.vercel.app
- Node version: `>=20 <23` (see `package.json` `engines`)

## Security headers

`vercel.json` sets these headers on all routes:

| Header | Value |
|--------|-------|
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |

CSP is intentionally omitted for now. Expo web bundles rely on inline scripts; a strict CSP can break the app. Revisit with report-only CSP later if needed.

## Beta indexing

`public/robots.txt` blocks all crawlers during the beta (`Disallow: /`). Remove or relax it before a public launch.

## Deploy

From `GapAssessment/`:

```bash
npm run release:web:check
vercel deploy --prod
```

Use `VERCEL_TOKEN` via environment variable. Do not pass `--token` on the CLI.

Preview deployments may require Vercel authentication. Production aliases on `*.vercel.app` stay public.

## Environment variables (Vercel Production)

Set **before** the production deploy. Expo embeds `EXPO_PUBLIC_*` at build time — changing env vars requires a full rebuild and redeploy.

| Variable | Required | Production value |
|----------|----------|------------------|
| `EXPO_PUBLIC_POSTHOG_KEY` | For analytics | Project API key from PostHog |
| `EXPO_PUBLIC_POSTHOG_HOST` | No | `https://us.i.posthog.com` |
| `EXPO_PUBLIC_POSTHOG_INTERNAL` | No | `false` |
| `EXPO_PUBLIC_POSTHOG_DISTINCT_ID` | No | Leave empty |

### Configure via CLI

From `GapAssessment/`:

```bash
vercel env add EXPO_PUBLIC_POSTHOG_KEY production
vercel env add EXPO_PUBLIC_POSTHOG_HOST production
vercel env add EXPO_PUBLIC_POSTHOG_INTERNAL production
vercel env ls
```

See `.env.example` for local development.

### PostHog validation after deploy

1. Open https://magi-decks-web.vercel.app and complete onboarding or start a deck
2. In PostHog, confirm events such as `onboarding_completed`, `deck_started`, and screen tracking
3. Confirm production users are **not** tagged `$internal_or_test_user` (`EXPO_PUBLIC_POSTHOG_INTERNAL=false`)

## Post-deploy smoke checklist

1. Open https://magi-decks-web.vercel.app
2. Repeat the local smoke checklist above
3. In DevTools → Network, confirm security headers on document responses
4. Confirm `robots.txt` returns `Disallow: /`
5. Validate PostHog events if analytics is enabled

## Scope of this beta

- Browser app only
- No install/PWA requirement in this release
- No offline/service-worker guarantees in this release
