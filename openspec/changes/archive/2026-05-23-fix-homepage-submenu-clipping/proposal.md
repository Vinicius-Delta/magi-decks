## Why

The homepage submenu currently overflows the intended content boundary, causing clipping and visual breakage on some viewport sizes. This should be fixed now to keep navigation readable and consistent with the project content-width constraints.

## What Changes

- Constrain homepage submenu positioning and sizing so it stays within the same max-width/content container rules as the rest of the page.
- Update submenu alignment logic to prevent horizontal overflow on desktop and mobile breakpoints.
- Define expected overflow behavior when submenu content is wider than available space (reposition and/or wrap, not clip outside viewport/container).

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `web-mobile-content-width`: Clarify and enforce requirements so nested navigation elements (including homepage submenu) must remain visually contained within defined content-width boundaries across breakpoints.

## Impact

- Affected code: homepage navigation/submenu layout styles and positioning logic.
- APIs: none.
- Dependencies: none expected.
- Systems: homepage UI rendering on desktop/mobile viewports.
