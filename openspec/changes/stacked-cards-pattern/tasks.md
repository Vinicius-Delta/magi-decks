## 1. UI Preparation

- [x] 1.1 Create `cardStackContainer` layout styles wrapping the main interactions exactly.
- [x] 1.2 Create `decorativeCardBack` and `decorativeCardFront` in the `StyleSheet`, providing position, opacity, scale transforms, and explicit z-indexes.
- [x] 1.3 Add `zIndex: 3` to the main `card` definition block within `StyleSheet.create`.

## 2. Component Refactoring

- [x] 2.1 Locate the `<GestureDetector>` node that manages primary swiping interactions.
- [x] 2.2 Wrap the `<GestureDetector>` within a new `<View style={styles.cardStackContainer}>`.
- [x] 2.3 Insert `<View style={styles.decorativeCardBack} />` and `<View style={styles.decorativeCardFront} />` before the `<GestureDetector>` inside the new wrapper.

## 3. Testing and Validation

- [x] 3.1 Verify via preview that swiping remains entirely uninhibited and that subsequent cards render without ghosting or layout jitter.
- [x] 3.2 Ensure typescript checks still pass with `npx tsc --noEmit`.