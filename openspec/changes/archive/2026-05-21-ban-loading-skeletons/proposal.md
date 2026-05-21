## Why

The app currently flashes skeleton-style loading surfaces during screen transitions, which makes the handoff from one screen to the next feel heavier and less intentional. We now have enough polished motion in the navigation flow that fake content scaffolds stand out as noise, especially on short loads.

## What Changes

- Replace skeleton and shimmer placeholders on navigational screens with neutral loading surfaces or blank transition containers.
- Remove screen-level reliance on fake card content during loading so the user sees a cleaner handoff between screens.
- Treat loading states as quiet transition behavior, not as preview content.

## Capabilities

### New Capabilities
- `loading-states`: app-wide rules for loading behavior that avoid skeleton, shimmer, and fake-content scaffolds on navigational screens.

### Modified Capabilities
- None

## Impact

- Affects the Home, Card, and Review screens where loading states can currently appear during navigation.
- Affects the shared loading placeholder component and any imports or timers that exist only to render skeleton UIs.
- May simplify screen-loading tests and remove placeholder-specific transition flashes from the app flow.
