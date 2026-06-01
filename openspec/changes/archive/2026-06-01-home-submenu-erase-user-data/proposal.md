## Why

The app stores all user state locally, but there is no in-app way to return to a clean first-run state. Users who want to restart their assessments, replay onboarding, or remove saved local state currently have to uninstall the app or manually clear storage outside the product.

## What Changes

- Add an `Erase all user data` action to the Home submenu.
- Require an explicit destructive confirmation before any stored data is removed.
- Clear all locally persisted user-owned app state in one flow: deck progress, archived results, onboarding state, saved language preference, Sonic Feedback preference, local metrics, and Entry Ritual stored state.
- Cancel any scheduled Entry Ritual focus reminder as part of the same reset so no stale reminder survives the erase flow.
- Return the app to the same first-run behavior it uses when no user data exists.

## Capabilities

### New Capabilities
- `user-data-reset`: Add a Home submenu erase action with confirmation, complete local-data wipe behavior, and defined first-run recovery after reset.

### Modified Capabilities
- `local-progress`: Extend local persistence requirements so an in-app erase flow can remove saved deck progress, archived results, metrics, and language preference.
- `sonic-feedback`: Clarify that erasing user data removes the saved Sonic Feedback preference and restores the default enabled state.
- `entry-ritual`: Clarify that erasing user data removes saved ritual state and cancels any scheduled Focus Reminder tied to that state.
- `onboarding-screen`: Clarify that the app returns to onboarding first-run mode after the erase flow removes the saved onboarding state.

## Impact

- Affected code:
  - `GapAssessment/src/screens/HomeScreen.tsx`
  - `GapAssessment/src/storage/*`
  - `GapAssessment/src/notifications/entryRitualReminder.ts`
  - onboarding and app-start routing logic
  - related screen and storage tests
- No new external services or backend APIs.
- Requires careful destructive-action UX and regression coverage for reset, reminder cleanup, and first-run recovery.
