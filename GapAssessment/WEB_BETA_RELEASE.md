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

## Scope of this beta

- Browser app only
- No install/PWA requirement in this release
- No offline/service-worker guarantees in this release
