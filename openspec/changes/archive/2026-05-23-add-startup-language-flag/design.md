## Context

The app already has a working locale system with two supported languages, persisted user preference, and device-locale fallback. That logic currently lives in `LocaleContext`, `resolveLocale`, and `localeStorage`.

The gap is web startup control. For QA, screenshots, demos, and deterministic testing, we need a way to open the web app in a known language directly from the URL without depending on whatever was previously saved or what locale the browser reports.

This change is cross-cutting because it touches web startup parsing, locale resolution precedence, and tests, but it should stay small and avoid introducing a full routing framework.

## Goals / Non-Goals

**Goals:**
- Allow the app to start in a specific supported language for the current session.
- Allow the web app to start in a specific supported language from a URL suffix.
- Make startup override precedence deterministic: startup override, then saved preference, then device locale, then `pt-BR`.
- Keep the existing manual language switch and persisted preference behavior intact when no override is provided.
- Ignore unsupported override values safely.
- Keep the implementation simple enough for the existing Expo web shell.

**Non-Goals:**
- Adding more locales.
- Reworking deck localization, translation dictionaries, or screen copy.
- Replacing persisted user preference with a new settings model.
- Building a generic runtime flag system for unrelated app settings.
- Adding full route-based navigation or multiple localized pages.

## Decisions

### 1. Use a web URL suffix instead of runtime config or CLI flags

Decision:
- Use the browser URL path suffix as the startup locale source on web, with supported suffixes mapped to `pt-BR` and `en`.

Rationale:
- The user explicitly wants the control in the web URL.
- A path suffix is shareable, visible, and easy to use for screenshots and QA links.
- It avoids adding environment setup just to open the app in English or Portuguese.

Alternative considered:
- Use query parameters such as `?lang=en`.
  - Rejected for this change because the request called for a URL suffix and a path suffix is the most direct interpretation.
- Use Expo runtime env/config.
  - Rejected because it does not satisfy the web URL requirement.

### 2. Treat the override as session-scoped startup input

Decision:
- The URL suffix sets the initial locale for the running web app session but does not overwrite saved preference by itself.

Rationale:
- QA and demo sessions need a temporary forced locale.
- Persisting the override automatically would create surprising side effects for normal users and make test cleanup harder.

Alternative considered:
- Save the override into local storage during boot.
  - Rejected because it changes user preference without explicit in-app action.

### 3. Insert startup override at the top of locale resolution

Decision:
- Resolve locale in this order:
  1. web URL suffix override
  2. saved preference
  3. device locale mapping
  4. default `pt-BR`

Rationale:
- This preserves all existing behavior while making the new control deterministic.
- It aligns with the user request without changing the meaning of saved preference.

Alternative considered:
- Make startup override lower priority than saved preference.
  - Rejected because it would not reliably force a launch language.

### 4. Validate override using existing supported-locale model

Decision:
- Reuse the existing `Locale` type and support check so only `pt-BR` and `en` are accepted from the web URL suffix.

Rationale:
- Avoids duplicate validation logic.
- Keeps the new behavior aligned with the existing localization contract.

Alternative considered:
- Accept arbitrary locale strings and map them loosely.
  - Rejected because it weakens testability and can create ambiguous behavior.

### 5. Restrict URL override parsing to web-only behavior

Decision:
- Parse the URL suffix only on web and keep native behavior unchanged.

Rationale:
- The request is specifically about the web version.
- Native startup does not naturally have a browser URL, so forcing one model across all platforms would add complexity without user value.

Alternative considered:
- Apply the same override mechanism to native.
  - Rejected because it would require a different input mechanism and broaden the change beyond the request.

## Risks / Trade-offs

- URL suffix parsing may conflict with the current web path structure -> Keep parsing minimal and only consume known locale suffixes.
- Developers may assume the startup override persists like the Home language switch -> Keep the override session-scoped and document precedence clearly.
- Invalid override values could hide mistakes silently -> Ignore unsupported values, but add tests and a clear default fallback path.

## Migration Plan

- Add a small web startup-locale URL reader module.
- Update locale bootstrapping to consult web URL override first on web.
- Add tests for precedence and invalid suffix values.

Rollback:
- Remove the web startup-locale reader and revert locale precedence to saved preference, device locale, `pt-BR`.

## Open Questions

- None for proposal-level work. The main assumption is that the requested suffix is path-based, such as `/en` or `/pt-BR`.
