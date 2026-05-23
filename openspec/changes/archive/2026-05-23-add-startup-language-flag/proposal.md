## Why

The app already supports `pt-BR` and `en`, but the web version has no reliable way to force a specific language directly from the URL for demos, QA, screenshots, or reproducible test sessions. Relying on saved preference or browser locale makes startup behavior harder to control and verify.

## What Changes

- Add a web startup language override that can force the app to boot in a supported locale from a URL suffix for the current session.
- Define a stable URL suffix shape for supported locales `pt-BR` and `en`.
- Make the startup override take precedence over saved language preference and device locale resolution.
- Keep the existing in-app language switch and persisted preference behavior unchanged when no startup override is provided.
- Ignore unsupported startup flag values and fall back to the current locale resolution flow.

## Capabilities

### New Capabilities
- `startup-language-override`: Accept and validate an explicit web URL locale override for the app session.

### Modified Capabilities
- `local-progress`: Change locale resolution requirements so startup override is checked before saved preference and device locale.

## Impact

- Affected code:
  - `GapAssessment/App.tsx`
  - `GapAssessment/src/i18n/LocaleContext.tsx`
  - `GapAssessment/src/i18n/resolveLocale.ts`
  - new web startup-locale URL parser module
- Affected tests:
  - locale resolution tests
  - web app startup or provider tests covering URL-suffix precedence
  - invalid-override fallback coverage
- Dependencies/systems:
  - web URL parsing and browser navigation state
  - no new translation service or locale library required
