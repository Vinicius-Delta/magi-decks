## Context

Entry Ritual already has a compact same-day state model: `entryRitualStorage.ts` persists `unlockedAt`, `rememberedLastStarted`, and `dailyFocusLock`, while `entryRitualData.ts` resolves whether the user should see the locked state, pre-reveal state, `Ritual Focus Surface`, completion, or no-focus. The revealed focus screen currently offers `later` and `completed`, and `later` is the only explicit action that leaves the ritual while preserving the `Daily Focus Lock`.

This change adds a same-day reminder path without introducing a broad notification settings surface or breaking the existing "one locked focus per day" behavior. The app currently has no notification dependency, no reminder listener at the app shell, and no shared reminder state in Entry Ritual storage. It does already have a Home toast pattern that can be reused for post-exit confirmation.

## Goals / Non-Goals

**Goals:**

- Replace the revealed-focus `later` action with `Remind me later`.
- Schedule at most one same-day local reminder for the active `Daily Focus Lock`, using the agreed fallback ladder of 3 hours, 1 hour, 30 minutes, 15 minutes, then 5 minutes.
- Replace any existing reminder for the same lock instead of stacking reminders.
- Keep reminder delivery, state, and cleanup subordinate to the `Daily Focus Lock`.
- Show success feedback on the `Deck Catalog`, keep failure feedback on the current `Ritual Focus Surface`, and keep persistent reminder state visible only inside Entry Ritual.
- Route reminder taps back into Entry Ritual so live reminders reopen the locked focus and stale reminders fall back to the normal current-state resolution.

**Non-Goals:**

- No recurring reminders, snooze flow, reminder history, or cross-product notification center.
- No persistent reminder badge or banner on the `Deck Catalog`.
- No direct deep link from a reminder into the source deck card.
- No web-specific browser reminder implementation for this first pass.
- No user-configurable reminder time picker or per-user reminder preference.

## Decisions

### Use `expo-notifications` for native local reminders and treat unsupported platforms as an explicit failure path

The implementation should add `expo-notifications` and use local scheduled notifications on supported native platforms. Web should keep the `Remind me later` action visible but return the unsupported toast instead of attempting a separate browser scheduling path.

Alternatives considered:

- Hide or disable the action on unsupported platforms: rejected because it would make the locked ritual surface behave differently across platforms.
- Build a web-specific reminder path first: rejected because it expands the change beyond the agreed same-day native reminder flow.

### Extend Entry Ritual stored state with one reminder record tied to the current lock

`EntryRitualStoredState` should gain optional reminder metadata, scoped to the active lock. The stored reminder should include enough data to reconcile scheduled notifications with the current lock, such as the notification identifier, scheduled fire time, and the lock identity (`dayKey`, `deckId`, `cardId`).

This lets the ritual:

- show a `Focus Reminder Hint` when the user returns later that day,
- replace a previous reminder for the same lock,
- cancel stale reminder records when the lock ends or the day rolls over,
- distinguish live reminder opens from stale notification taps.

Alternatives considered:

- Keep reminder state only inside the notification payload: rejected because the ritual also needs in-app replacement, hint rendering, and cleanup.
- Store reminders outside Entry Ritual storage: rejected because the reminder is defined as part of the `Daily Focus Lock` lifecycle, not as a separate product surface.

### Centralize scheduling, cancellation, and permission handling in one Entry Ritual reminder service

Add a dedicated module for reminder operations, separate from the existing pure snapshot resolution helpers. That module should:

- decide the fallback fire time from the agreed ladder,
- request permission when needed,
- return structured outcomes such as `scheduled`, `denied`, `unsupported`, and `no-time-left`,
- cancel and replace existing scheduled notifications,
- format the local-time success message payload used by the `Deck Catalog` toast.

This keeps `ImprovementCollectionScreen` focused on UI transitions and avoids spreading reminder policy across the screen, storage, and app shell.

Alternatives considered:

- Schedule notifications directly inside the screen component: rejected because it would mix platform APIs, permission logic, and UI state too tightly.
- Put reminder logic inside `entryRitualData.ts`: rejected because that module is currently centered on state resolution and persistence, not platform side effects.

### Reuse the existing Home toast pattern for success and keep failure feedback local to Entry Ritual

The app already has a `HomeScreen` toast pattern. Reminder success should reuse that surface by navigating back to `Home` with a transient toast payload after scheduling succeeds. Failure stays on `ImprovementCollectionScreen` as a ritual-local toast because the user has not actually left the ritual.

To avoid replaying stale success toasts, the Home toast payload should be consumed once and cleared after render or timeout.

Alternatives considered:

- Add a new global toast provider: rejected because the app already has a sufficient deck-catalog toast pattern and the change does not need a new cross-app feedback system.
- Show success before exiting the ritual: rejected because the confirmation would be easy to miss during navigation.

### Add a root-level reminder response listener that routes through Entry Ritual instead of directly into a deck

The app shell should own reminder-open handling near `NavigationContainer`, using a navigation ref or equivalent root navigation helper. Reminder payloads should identify Entry Ritual as the destination, not a source deck route.

When a reminder opens:

- if the corresponding lock is still active, navigate to `EntryRitual` and let the existing snapshot resolution reopen the locked `Ritual Focus Surface`,
- if the lock is stale, still navigate to `EntryRitual` and let the current snapshot resolution choose the right normal state.

Alternatives considered:

- Navigate directly to the source deck card: rejected because it bypasses the ritual surface and breaks the agreed product re-entry path.
- Ignore stale taps entirely: rejected because the user should still land somewhere meaningful even if the old focus expired.

## Risks / Trade-offs

- [Native/web divergence] → Keep the button visible everywhere, but treat unsupported platforms as a first-class failure path with explicit copy and tests.
- [Reminder state could drift from lock state] → Tie reminder metadata to the lock identity and cancel/clear it whenever the lock ends, including completion, card unavailability, and day rollover.
- [Success toast could replay unexpectedly on Home re-renders] → Use a one-shot toast payload that is cleared after display.
- [Time ladder and local-day boundary bugs] → Centralize fire-time selection in one helper with deterministic tests around edge times near midnight.
- [Notification tap handling can become app-shell specific] → Keep payloads narrow and route all reminder opens back to `EntryRitual` so screen-level logic remains the single source of truth for current ritual state.

## Migration Plan

1. Install `expo-notifications` and add an Entry Ritual reminder module plus any required app-shell listener wiring.
2. Extend Entry Ritual stored state with reminder metadata and add reminder cleanup helpers tied to `Daily Focus Lock` lifecycle changes.
3. Replace the revealed-focus `later` action with `Remind me later`, wire success/failure toasts, and add the resumed `Focus Reminder Hint`.
4. Add reminder-open routing back into `EntryRitual` from the app shell.
5. Add or update tests for fallback scheduling, permission denial, unsupported platform behavior, reminder replacement, cleanup on lock end, and stale reminder routing.
6. If rollback is needed, remove the reminder action and app-shell listener, cancel any pending reminder on startup, and ignore/clear stored reminder metadata while preserving the existing `Daily Focus Lock` behavior.

## Open Questions

- None at proposal time.
