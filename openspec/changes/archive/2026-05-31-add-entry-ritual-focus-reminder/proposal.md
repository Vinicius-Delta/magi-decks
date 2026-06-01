## Why

Entry Ritual currently uses `later` as a same-day exit that preserves the `Daily Focus Lock`, but it does not give the user a way to ask the app to bring that locked focus back later in the day. Adding a same-day reminder path makes the locked focus more actionable without introducing a new cross-product notification system or breaking the ritual's existing one-focus-per-day model.

## What Changes

- Replace the revealed-focus `later` action with a `Remind me later` action on the `Ritual Focus Surface`.
- Let the revealed-focus action schedule one same-day local `Focus Reminder` for the current `Daily Focus Lock`, using the longest available fallback from 3 hours, 1 hour, 30 minutes, 15 minutes, then 5 minutes.
- Allow repeated reminder taps for the same `Daily Focus Lock` to replace the existing reminder instead of stacking reminders.
- Keep reminder state scoped to Entry Ritual by showing success on the `Deck Catalog` via a time-specific toast and showing persistent reminder state only when the user returns to the locked `Ritual Focus Surface`.
- Add explicit failure behavior for denied permission, unsupported platforms, and "not enough time left today" cases without exiting the ritual when no reminder is scheduled.
- Cancel any pending `Focus Reminder` whenever the underlying `Daily Focus Lock` ends, and route live or stale reminder opens back through Entry Ritual's existing state machine.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `entry-ritual`: Add same-day focus reminder scheduling, replacement, feedback, and cleanup behavior to the locked focus flow.

## Impact

- Affects Entry Ritual UI, state, and navigation inside `GapAssessment/src/screens/ImprovementCollectionScreen.tsx` and related Entry Ritual data/storage utilities.
- Adds local reminder scheduling support, permission handling, and platform gating in the Expo app under `GapAssessment/`.
- Adds or updates tests for reminder scheduling fallbacks, toast/hint feedback, stale reminder routing, and reminder cleanup when the `Daily Focus Lock` ends.
- Updates the Entry Ritual OpenSpec delta so the reminder behavior remains aligned with the current glossary in `CONTEXT.md`.
