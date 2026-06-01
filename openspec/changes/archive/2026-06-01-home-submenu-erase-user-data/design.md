## Context

The app already exposes several Home submenu actions and persists user-owned state across multiple modules: deck progress and archived results, onboarding completion, locale preference, Sonic Feedback preference, local metrics, and Entry Ritual lock/reminder state. The product currently has no in-app reset path, so "start over" requires external storage clearing or reinstall.

This change is cross-cutting because a single destructive action must coordinate UI confirmation, multiple storage modules, notification cleanup, and post-reset navigation. The implementation also has an in-memory state concern: clearing persisted storage alone is not enough, because the running app already holds current locale, Sonic Feedback, and navigation state in memory.

## Goals / Non-Goals

**Goals:**
- Add one clearly labeled destructive reset action to the Home submenu.
- Require explicit confirmation before erasing any data.
- Clear all user-owned local state in one orchestration path instead of scattering deletes across UI code.
- Cancel any scheduled Entry Ritual reminder so no stale reminder survives reset.
- Return the user to true first-run behavior immediately after reset, including first-run onboarding and default preference behavior.

**Non-Goals:**
- Adding a general settings screen or broader account/privacy center.
- Introducing cloud backup, export, or selective reset options.
- Changing existing deck, review, or Entry Ritual behavior outside the erase flow.
- Resetting non-user app assets, bundled content, or developer-only preview routes.

## Decisions

### 1. Keep the entry point in the existing Home submenu and gate it with a destructive confirmation

The reset action belongs beside the other cross-app controls already exposed from Home. Selecting it should open a confirmation step with explicit destructive copy and separate cancel/confirm actions; the reset must not start from a single tap.

Alternatives considered:
- Immediate erase on submenu tap: rejected because accidental activation would be too costly.
- Separate reset screen: rejected because the product does not otherwise expose a settings destination and the request is intentionally narrow.

### 2. Use one dedicated reset orchestrator instead of `AsyncStorage.clear()`

Implementation should use a single helper that owns the erase sequence:
- load the current deck catalog so deck-state and archived-result keys can be removed intentionally
- clear onboarding, locale, Sonic Feedback, metrics, and Entry Ritual storage
- cancel any saved Entry Ritual reminder before clearing its stored state

This keeps the reset scope explicit and testable, and avoids deleting unrelated storage that may be introduced by libraries, debug tooling, or future non-user cache entries.

Alternatives considered:
- `AsyncStorage.clear()`: rejected because it is too broad and would couple the feature to every key in storage, including non-user keys.
- Calling each storage clear inline from `HomeScreen`: rejected because it would duplicate orchestration logic in UI code and make testing harder.

### 3. Re-enter first-run state explicitly after erase instead of waiting for the next cold launch

After successful reset, the app should immediately navigate to `Onboarding` in first-run mode and clear any transient Home submenu/overlay state. Because locale and Sonic Feedback also live in memory, the reset flow should refresh those runtime values instead of only deleting persisted keys.

For locale, the post-reset session should recompute the same startup choice the app uses on launch: URL override first when present, otherwise device locale fallback because the saved preference has been erased. That preserves existing startup-language rules while still making reset behave like first run immediately.

Alternatives considered:
- Only clear storage and leave the current session running until the next app relaunch: rejected because the user would remain inside stale in-memory state and would not truly see first-run behavior.
- Force a full app remount/restart: rejected as more invasive than needed when navigation reset plus context refresh can provide the same user-visible outcome.

### 4. Treat reset as all-or-nothing from the user's perspective

The flow should only leave the current experience after the cleanup path succeeds. If any destructive step fails, the app should keep the user on Home, close or preserve the confirmation safely, and avoid pretending reset completed.

Alternatives considered:
- Best-effort partial cleanup with silent failures: rejected because it could leave orphaned reminders or partially erased progress with no trustworthy user signal.

## Risks / Trade-offs

- Partial cleanup across multiple modules could leave inconsistent state -> Mitigation: centralize the reset helper, order reminder cancellation before stored-state deletion, and cover the sequence with focused tests.
- Post-reset runtime state could still reflect old in-memory preferences -> Mitigation: explicitly refresh locale and Sonic Feedback runtime state as part of the success path, not only persisted storage.
- A destructive submenu action could be triggered accidentally -> Mitigation: require explicit confirmation with destructive wording and a safe cancel path.
- Reset logic may drift as new persisted modules are added later -> Mitigation: keep reset ownership in one helper and add/update tests whenever a new user-owned storage module is introduced.

## Open Questions

- Whether the final shipped copy should say `Erase all user data`, `Reset app data`, or a localized equivalent with softer wording. The behavior is clear either way, but product copy should be confirmed before implementation.
