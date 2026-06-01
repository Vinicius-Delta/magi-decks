## 1. Reminder Foundation

- [x] 1.1 Install and configure the native reminder dependency for local scheduled notifications in `GapAssessment`.
- [x] 1.2 Add an Entry Ritual reminder service that selects the longest valid same-day fallback delay and returns structured outcomes for success, denied permission, unsupported platform, and no-time-left.
- [x] 1.3 Extend Entry Ritual storage to persist reminder metadata tied to the current `Daily Focus Lock`.
- [x] 1.4 Add helper logic to cancel and clear any stored reminder when a `Daily Focus Lock` ends.

## 2. Entry Ritual Flow Updates

- [x] 2.1 Replace the revealed-focus `later` action with `Remind me later` on the `Ritual Focus Surface`.
- [x] 2.2 Wire `Remind me later` to schedule or replace the current lock's reminder and keep the ritual open on scheduling failures.
- [x] 2.3 Show the denied-permission, unsupported-platform, and no-time-left failure toasts on the current `Ritual Focus Surface`.
- [x] 2.4 Show the passive `Focus Reminder Hint` when the user returns to a locked focus that already has an active reminder.

## 3. Success Feedback And Re-entry

- [x] 3.1 Reuse the Home toast pattern to show a time-specific reminder confirmation on the `Deck Catalog` after successful scheduling.
- [x] 3.2 Add app-shell reminder response handling that routes reminder taps back into `EntryRitual`.
- [x] 3.3 Ensure live reminder taps resume the locked `Ritual Focus Surface` and stale reminder taps resolve the normal current Entry Ritual state.

## 4. Lock Lifecycle Cleanup

- [x] 4.1 Cancel any pending reminder when the focused card is completed through Entry Ritual.
- [x] 4.2 Cancel any pending reminder when saved progress clears the lock, the locked card becomes unavailable, or the local day boundary expires the lock.
- [x] 4.3 Preserve reminder replacement behavior for repeated `Remind me later` taps on the same lock without stacking notifications.

## 5. Tests And Verification

- [x] 5.1 Add unit tests for fallback delay selection, reminder replacement, permission-denied results, unsupported-platform results, and no-time-left results.
- [x] 5.2 Add Entry Ritual tests covering successful reminder scheduling, failure toasts, resumed reminder hint rendering, and reminder cleanup when the lock ends.
- [x] 5.3 Add app-shell or navigation tests for live reminder opens and stale reminder opens.
- [x] 5.4 Add Deck Catalog toast tests for the time-specific success confirmation.
- [x] 5.5 Run `npm run typecheck` in `GapAssessment`.
- [x] 5.6 Run targeted Jest suites for Entry Ritual, storage, and reminder-related app-shell changes.
