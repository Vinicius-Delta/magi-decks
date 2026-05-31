## Context

The current Entry Ritual flow already stores a same-day `dailyFocusLock` using a `dayKey` and reopens the same revealed focus while that lock remains active. The canonical `entry-ritual` spec matches that behavior, but `CONTEXT.md` still describes `later` as a recompute path. The active ritual focus does not currently tell the user how long today's focus lasts, and there is no existing reusable countdown pattern in the app.

## Goals / Non-Goals

**Goals:**
- Make today's ritual commitment legible by showing how much time remains once a focus has been revealed
- Preserve the current lock semantics that are already implemented in code
- Keep the countdown aligned with the existing next-local-midnight expiry rule
- Avoid new persisted ritual timing fields unless the requirement changes beyond same-day expiry

**Non-Goals:**
- Changing the unlock threshold, reveal flow, or focus-selection logic
- Replacing local-day expiry with a rolling 24-hour timer
- Adding reminders, notifications, or global countdown UI outside the active ritual focus surface

## Decisions

### 1. Derive the countdown from the next local day boundary

The countdown will be computed from current device-local time to the next local midnight, because the existing focus commitment already expires by local day rather than by elapsed hours since reveal.

Alternative considered:
- Store an explicit expiry timestamp when the ritual is revealed. Rejected because the current data model already expresses the rule through `dayKey`, and adding persisted timing would expand scope without changing the contract.

### 2. Show the countdown only on the active locked ritual focus surface

The countdown will appear only when the user is looking at an active ritual focus for the current day, including when that focus is resumed later the same day.

Alternatives considered:
- Show the countdown in the pre-unlock locked state. Rejected because that state refers to the evidence gate, not the same-day focus lock.
- Show the countdown in global navigation or elsewhere in the app. Rejected because the request is specifically about the locked ritual card flow, and broader surfacing would add product scope.

### 3. Refresh the countdown while visible and expire the open surface at the day boundary

The visible countdown should refresh while the focus surface stays open, and the screen should re-evaluate ritual state when the next local day boundary passes so the UI does not display an expired daily focus after the timer reaches zero.

Alternative considered:
- Only refresh ritual state when the user leaves and reopens the screen. Rejected because a visible countdown that reaches zero without changing the locked state would contradict the existing day-boundary rule.

### 4. Treat the current code as the source of truth for `later`

Supporting documentation will be aligned to the implemented behavior where revealing the ritual card creates the Daily Focus Lock and choosing `later` leaves the ritual while preserving that same-day focus.

Alternative considered:
- Revert the code to the older context wording where `later` recomputes on the next visit. Rejected because the user explicitly confirmed the code is correct.

## Risks / Trade-offs

- Device clock or timezone changes could make the countdown jump unexpectedly -> Recompute from current local time on each refresh and clamp expired values at zero before re-evaluating ritual state
- Minute-level refresh is less precise than a second-by-second timer -> Acceptable because the ritual contract is a same-day boundary, not a precision stopwatch
- Midnight rollover while the screen is open may swap the user from a focus surface to a pre-reveal or no-focus state -> This is consistent with the existing ritual contract and preferable to showing an expired daily focus
