## 1. Project Setup

- [x] 1.1 Initialize Expo project with TypeScript template (blank or tabs)
- [x] 1.2 Install and configure navigation (React Navigation with native stack)
- [x] 1.3 Install animation libraries (react-native-reanimated, react-native-gesture-handler)
- [x] 1.4 Install local storage dependency (@react-native-async-storage/async-storage)
- [x] 1.5 Configure app.json / app.config.ts with app name, icons, and splash screen
- [x] 1.6 Verify project runs on iOS simulator and Android emulator

## 2. Data Layer

- [x] 2.1 Create static JSON files for Currículo deck (12 cards) and Portfólio deck (10 cards)
- [x] 2.2 Define TypeScript types for Deck, Card, CardResponse, and DeckState
- [x] 2.3 Implement AsyncStorage helpers: saveResponse, loadDeckState, resetDeck, archiveResult
- [x] 2.4 Implement metrics helpers: recordStart, recordCompletion, recordCrossDeckEngagement
- [x] 2.5 Write unit tests for storage helpers

## 3. Navigation & Screens Structure

- [x] 3.1 Set up root navigator with Home and DeckStack
- [x] 3.2 Create Home screen layout with deck cards and progress indicators
- [x] 3.3 Create Card screen with deck header, card content area, and action buttons
- [x] 3.4 Create Review screen with flagged items list and expandable details
- [x] 3.5 Wire navigation flow: Home → Card → Review → Home

## 4. Home Screen

- [x] 4.1 Build deck card UI with title, progress count, and completion badge
- [x] 4.2 Load and display deck states from AsyncStorage on mount
- [x] 4.3 Implement "Refazer" button with confirmation and archive/reset logic
- [x] 4.4 Handle navigation to Card screen on deck selection
- [x] 4.5 Add empty state and basic styling

## 5. Card Screen & Interactions

- [x] 5.1 Build card content layout: deck + position header, afirmação, dica, passos
- [x] 5.2 Implement swipe gesture with Reanimated + Gesture Handler (left/right)
- [x] 5.3 Implement "Já fiz" and "Preciso melhorar" buttons as fallback
- [x] 5.4 Add card exit/enter animations (slide + fade)
- [x] 5.5 Save response to AsyncStorage and advance to next card
- [x] 5.6 Navigate to Review screen after last card is answered
- [x] 5.7 Handle edge case: user exits mid-deck and resumes later

## 6. Review Screen

- [x] 6.1 Build list of cards marked "Preciso melhorar" with title and dica resumo
- [x] 6.2 Implement expand/collapse interaction for full dica + passos
- [x] 6.3 Add empty state when no cards were flagged
- [x] 6.4 Add "Voltar ao início" button that navigates to Home
- [x] 6.5 Ensure completion badge and progress update on Home after returning

## 7. Metrics & Validation

- [x] 7.1 Integrate recordStart on deck selection
- [x] 7.2 Integrate recordCompletion on deck finish
- [x] 7.3 Integrate recordCrossDeckEngagement when a completed-deck user starts the other deck
- [x] 7.4 Add debug view or console logging for metrics during development
- [x] 7.5 Verify metrics survive app restarts

## 8. Polish & QA

- [x] 8.1 Ensure 60fps swipe animations on physical device
- [ ] 8.2 Test complete flow on iOS and Android
- [x] 8.3 Handle AsyncStorage errors gracefully (fallback UI, retry)
- [x] 8.4 Verify offline mode works fully
- [x] 8.5 Add app icons and splash screen assets
- [ ] 8.6 Run Expo build preview (EAS) for both platforms
