## 1. Web URL Locale Input

- [x] 1.1 Add a web startup-locale reader that parses the locale suffix from the current URL path.
- [x] 1.2 Validate the parsed suffix against supported locales and ignore unsupported values.
- [x] 1.3 Limit URL-suffix parsing to web so native locale behavior remains unchanged.

## 2. Locale Resolution

- [x] 2.1 Update locale bootstrapping in `LocaleContext` to resolve URL-suffix override before saved preference and device locale.
- [x] 2.2 Keep URL-suffix override session-scoped so it does not overwrite saved preference unless the user changes language in the UI.
- [x] 2.3 Preserve the existing fallback path when no valid URL-suffix override is provided.

## 3. Verification

- [x] 3.1 Add web tests for supported URL suffix overrides `pt-BR` and `en`.
- [x] 3.2 Add a precedence test covering URL-suffix override over saved preference.
- [x] 3.3 Add a fallback test covering unsupported URL suffix values.
