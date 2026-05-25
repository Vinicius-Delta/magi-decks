## Why

Users on web currently do not have an in-app way to discover how to add the current page to their device home screen. This creates friction for repeat visits and misses a lightweight retention cue.

## What Changes

- Add a new `Add shortcut` option to the HomeScreen submenu on web only.
- Define web-only interaction behavior:
- Use browser install/add-to-home-screen prompt when available.
- Show clear manual instructions fallback when the prompt is unavailable.
- Keep native iOS/Android app behavior unchanged.

## Capabilities

### New Capabilities
- `web-homescreen-shortcut-option`: Define visibility and behavior for a web-only HomeScreen submenu action that helps users add the current page to the home screen.

### Modified Capabilities
- None.

## Impact

- Affected code: HomeScreen submenu item model/rendering and web platform action handler.
- APIs: none.
- Dependencies: none required.
- Systems: web menu UX only.
