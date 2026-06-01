## 1. Reset orchestration

- [x] 1.1 Add a dedicated erase-all-user-data helper that clears deck progress, archived results, onboarding state, locale preference, Sonic Feedback preference, metrics, and Entry Ritual stored state.
- [x] 1.2 Integrate Focus Reminder cancellation into the reset helper before Entry Ritual reminder state is deleted.
- [x] 1.3 Add any small storage/runtime helpers needed to refresh locale and Sonic Feedback to first-run defaults after reset.

## 2. Home submenu flow

- [x] 2.1 Add the `Erase all user data` action to the Home submenu with localized copy and stable test IDs.
- [x] 2.2 Implement the destructive confirmation flow with cancel and confirm actions.
- [x] 2.3 Wire successful reset completion to close transient Home UI state and route the app into onboarding first-run mode.

## 3. Verification

- [x] 3.1 Add unit coverage for the reset helper, including reminder cancellation and full local-data cleanup.
- [x] 3.2 Add Home submenu interaction tests for confirmation cancel vs confirm behavior.
- [x] 3.3 Add post-reset flow coverage that verifies onboarding first-run re-entry and restored default Sonic Feedback behavior.
