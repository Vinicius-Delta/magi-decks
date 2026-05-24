## 1. Add web-only HomeScreen submenu option

- [x] 1.1 Identify HomeScreen submenu option source and add `Add shortcut` item behind a web-platform visibility gate.
- [x] 1.2 Add localized label key/value for the new submenu option in supported app languages.

## 2. Define shortcut action behavior for supported and unsupported web prompts

- [x] 2.1 Implement click handler path that attempts native add/install prompt when available in the current browser.
- [x] 2.2 Implement fallback path that shows manual add-to-home-screen guidance when native prompt is unavailable.

## 3. Verify scope and behavior

- [x] 3.1 Validate that `Add shortcut` appears on web and is absent on native platforms.
- [ ] 3.2 Manually validate one prompt-available browser path and one fallback-only path, and confirm no regression to existing submenu actions.
