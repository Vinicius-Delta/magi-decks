## Context

Gap Assessment already defines a clear product rule for transition feedback: only meaningful committed state changes should produce feedback, and confirm versus flag should behave as sibling diagnostic choices rather than success versus failure. That rule is captured in `CONTEXT.md` and echoed in `docs/sonic-feedback-handoff.md`.

The app currently has `expo-haptics` installed and one isolated haptic use in `ReviewEmptyState.tsx`, but the core assessment loop itself has no shared tactile behavior. The main integration points for this change are the committed deck-entry action on `HomeScreen` and the committed answer flow on `CardScreen`.

## Goals / Non-Goals

**Goals:**

- Make the native core diagnostic loop feel more responsive and intentional.
- Keep haptic semantics aligned with the existing Sonic Feedback model.
- Trigger haptics only after real state-change commits, not on exploratory gesture movement.
- Keep the implementation small and local to the current loop.

**Non-Goals:**

- Do not add audio playback, a haptics toggle, or new preference persistence in this pass.
- Do not add haptics to web.
- Do not add continuous drag, hover, scroll, or entrance-animation haptics.
- Do not broaden this change to onboarding, undo, review, or settings feedback yet.

## Decisions

- **Treat haptics as the native tactile counterpart to Sonic Feedback.**
  The same committed-state-change boundary should apply: if the event is meaningful enough for Sonic Feedback semantics, it is meaningful enough for haptics on native.
  Alternative considered: defining a separate haptic-only rule set. Rejected because it would create a second feedback model for the same diagnostic loop.

- **Keep P0 scope to four committed moments.**
  The first pass should cover `deck-start`, `answer-confirm`, `answer-flag`, and `deck-complete`.
  Alternative considered: including undo and onboarding reuse immediately. Rejected because those are valid follow-ups but not necessary to make the core loop feel tactile.

- **Fire haptics on commit success, not on press-down.**
  Deck-entry haptics should occur when the app has committed to opening or resuming a deck. Answer haptics should occur only after the response commit succeeds. Completion haptics should occur once when the final answer commit completes and the app transitions to Review.
  Alternative considered: firing on button press or threshold crossing. Rejected because those moments can still cancel or fail, which breaks the committed-state-change rule.

- **Keep web silent and native failure paths quiet.**
  Web should not emulate haptics. If `expo-haptics` is unavailable or throws, the flow should continue silently without affecting navigation or answer persistence.
  Alternative considered: adding web vibration or fallback shims. Rejected because the requested scope is soft native haptics, not cross-platform feedback emulation.

- **Do not tie haptics to reduced-motion in this pass.**
  Reduced motion already controls visual animation intensity, while the product language treats feedback as a separate concept. This pass should preserve that separation.
  Alternative considered: disabling haptics whenever reduced motion is enabled. Rejected because that would introduce a new product rule that the current context does not define.

- **Prefer a tiny shared helper over repeated dynamic imports.**
  A small native-only utility can centralize platform gating, `expo-haptics` calls, and silent failure behavior so `HomeScreen` and `CardScreen` stay focused on their flow logic.
  Alternative considered: inlining haptic imports in each screen. Rejected because it duplicates the same platform/failure behavior in multiple places.

## Risks / Trade-offs

- **[Risk]** Haptics could feel too busy if they trigger during exploration rather than commitment.
  **Mitigation:** Fire only after committed deck entry or successful answer persistence, never during drag progress or press-down.

- **[Risk]** Confirm and flag could feel like reward versus punishment.
  **Mitigation:** Keep both cues soft and sibling-like, with completion as the only slightly fuller cue.

- **[Risk]** Trigger timing could drift between tap and swipe paths.
  **Mitigation:** Route both entry methods through the same committed deck-open path before firing `deck-start`.

- **[Risk]** Native-only behavior can be hard to verify in tests.
  **Mitigation:** Isolate haptic calls behind a helper and assert whether the helper was invoked for committed versus non-committed cases.
