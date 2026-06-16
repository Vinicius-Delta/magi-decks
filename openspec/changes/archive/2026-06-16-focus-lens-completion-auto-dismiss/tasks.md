## 1. Spec and product alignment

- [x] 1.1 Apply the `focus-lens` spec delta in this change.
- [x] 1.2 Update `CONTEXT.md` Focus Completion Screen rules to describe Focus Lens continuation instead of Deck Catalog return.

## 2. Motion and timing

- [x] 2.1 Add `completionDismiss` motion tokens (dwell 2000ms, exit ~220ms) and `COMPLETION_REVEAL_SETTLE_MS` derived from existing completion reveal timings.
- [x] 2.2 Add `completionExitProgress`, dismiss timer ref, and guards against double-schedule.

## 3. Screen behavior

- [x] 3.1 Schedule dismiss when `snapshot.status === 'completion'` and not in preview, after reveal settle + dwell.
- [x] 3.2 Animate completion UI out via `completionExitStyle` on progress header (completion only) and completion shell slot.
- [x] 3.3 On dismiss complete, call `reloadCollection({ keepPreviousContent: true })` through `runFocusLensActionTransition` (mirror error-retry pattern); do not call `navigation.replace('Home')`.
- [x] 3.4 Clean up timers and exit progress on blur, unmount, and status changes away from completion.
- [x] 3.5 Skip auto-dismiss when `isPreview` is true.

## 4. Tests

- [x] 4.1 Update completion screen tests to use fake timers; assert transition to `pre-reveal` or `no-focus` after dwell + exit.
- [x] 4.2 Assert `navigation.replace('Home')` is not invoked by auto-dismiss.
- [x] 4.3 Add preview-route test asserting completion snapshot stays stable (no auto-reload).
- [x] 4.4 Run `npm test -- --testPathPattern=ImprovementCollectionScreen.test`.
