## 1. Home completion state

- [x] 1.1 Extend Home completion-state derivation so Home can detect when all diagnostic decks are completed.
- [x] 1.2 Add a Home-level predicate for whether any saved answer still uses `preciso-melhorar` so the completed helper can choose its copy truthfully.
- [x] 1.3 Keep the completed-diagnosis helper mutually exclusive with the existing first-run helper state.

## 2. Helper UI and navigation

- [x] 2.1 Add localized completed-diagnosis helper copy for both actionable and no-action outcomes in `pt-BR` and `en`.
- [x] 2.2 Render the completed-diagnosis helper above the Home deck list using the existing helper-box visual treatment and a tappable wrapper.
- [x] 2.3 Route helper activation through the existing Home-to-`EntryRitual` navigation path so tapping the helper opens `Act`.

## 3. Verification

- [x] 3.1 Add Home screen coverage for showing the completed-diagnosis helper only after all decks are completed.
- [x] 3.2 Add coverage for the actionable copy variant when at least one completed-deck answer still uses `preciso-melhorar`.
- [x] 3.3 Add coverage for the calmer copy variant when all decks are completed and no `preciso-melhorar` answers remain.
- [x] 3.4 Add coverage that tapping the completed-diagnosis helper navigates from Home to `EntryRitual`.
