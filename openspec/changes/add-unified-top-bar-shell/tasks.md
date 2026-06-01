## 1. Shared Top-Bar Foundation

- [ ] 1.1 Create a reusable `AppTopBar` component with left slot, centered title, and right slot layout.
- [ ] 1.2 Add top-bar slot props for contextual action, placeholder mode, accessibility label/state, and test IDs.
- [ ] 1.3 Implement top-bar styling using existing design tokens (spacing, radius, color, typography) without introducing new visual language.

## 2. Utility Menu Reuse

- [ ] 2.1 Extract or share existing utility-menu action handlers (tutorial and language) for reuse across target screens.
- [ ] 2.2 Ensure language-switch behavior remains persisted and localized exactly as current behavior.
- [ ] 2.3 Ensure utility-menu open/close behavior remains non-blocking with existing overlays and screen interactions.

## 3. Screen Integrations

- [ ] 3.1 Integrate `AppTopBar` into `HomeScreen` with left placeholder and right utility-menu trigger.
- [ ] 3.2 Integrate `AppTopBar` into `ImprovementCollectionScreen` (Entry Ritual) with left return-to-Deck-Catalog and right utility-menu trigger.
- [ ] 3.3 Integrate `AppTopBar` into `CardScreen` with existing back action on the left and utility-menu trigger on the right.
- [ ] 3.4 Integrate `AppTopBar` into `ReviewScreen` with existing return action on the left and utility-menu trigger on the right.
- [ ] 3.5 Verify floating Global Navigation still behaves exactly as specified on top-level screens and remains hidden on Card/Review.

## 4. Verification And Regression Coverage

- [ ] 4.1 Add/update component tests for top-bar slot behavior (interactive actions vs placeholders).
- [ ] 4.2 Add/update screen tests for left/right slot outcomes on Home, Entry Ritual, Card, and Review.
- [ ] 4.3 Add/update accessibility assertions for slot labels/states and centered title presence.
- [ ] 4.4 Add/update regression tests for Global Navigation visibility rules and unchanged review/card ritual core behaviors.
- [ ] 4.5 Run target test suites and type checks for touched files.
