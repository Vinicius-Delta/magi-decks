## Why

Designers actively seeking employment lack a fast, self-service way to diagnose gaps in their job-search materials (CV and portfolio). This creates uncertainty about what to improve first, slowing down their recolocação process. A lightweight mobile diagnostic tool fills this gap without requiring coaching or complex setup.

## What Changes

- Create a new React Native mobile app (iOS + Android) using Expo
- Implement two static assessment decks: **Currículo** (12 cards) and **Portfólio** (10 cards)
- Build a card-based interaction flow with swipe and button inputs
- Add local persistence (AsyncStorage/SQLite) for progress tracking
- Provide a review screen summarizing cards marked "Preciso melhorar"
- Track completion metrics locally to validate product-market fit

## Capabilities

### New Capabilities
- `deck-assessment`: Core card-based assessment flow — deck selection, card navigation, user response capture ("Já fiz" / "Preciso melhorar"), and completion tracking
- `local-progress`: Local storage of deck progress, completion state, and metrics (completion rate, return rate) without cloud sync or user accounts
- `review-summary`: Post-deck review screen listing cards marked as needing improvement with expandable details

### Modified Capabilities
- None

## Impact

- New mobile app codebase (React Native + Expo)
- No backend or API dependencies
- No integration with the existing Chrome extension
- Local-only data storage; progress is lost on uninstall
