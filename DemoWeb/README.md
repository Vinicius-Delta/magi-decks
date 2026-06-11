# Demo Web Experience

Separate Next.js app for the public MAGI Decks demo path.

## Scripts

- `npm run clean`
- `npm run dev`
- `npm run typecheck`
- `npm run build`
- `npm run start`
- `npm run check`

`npm run dev` and `npm run build` now clear `DemoWeb/.next` first so stale chunk files do not survive across mode switches.

## Environment

- `NEXT_PUBLIC_DEMO_FULL_APP_URL`: shared target for both primary CTA endings

If the variable is missing, the app falls back to `https://example.com/magi-decks` as a placeholder.

## Notes

- Progress and locale stay in memory only for the current tab.
- Refresh or reopen resets the demo to the initial English state.
- Sonic Feedback uses the restrained demo cue set from `PARITY_REFERENCES.md`.
