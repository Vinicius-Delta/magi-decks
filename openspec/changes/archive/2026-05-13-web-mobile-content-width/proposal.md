## Why

Gap Assessment is intentionally mobile-first, but the web build currently lets the app content stretch across wide desktop browser windows. That makes the diagnostic deck feel less like the phone-sized experience the product is designed around.

## What Changes

- Add a web-only centered foreground frame for the app content.
- Cap the web foreground content at `480px` while still allowing it to shrink to smaller browser widths.
- Keep the ambient shader/background full-screen behind the constrained app content.
- Preserve iOS and Android layout behavior.

## Capabilities

### New Capabilities
- `web-mobile-content-width`: Web foreground app content is centered and capped at a mobile-like width.

### Modified Capabilities

## Impact

- `GapAssessment/App.tsx` receives a small web-only shell style.
- No data, storage, navigation, dependency, route type, or deck content changes.
