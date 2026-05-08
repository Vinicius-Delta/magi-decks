## Context

This is a new mobile product — a self-service gap assessment tool for designers actively seeking employment. There is no existing mobile codebase. The app is intentionally lightweight: no backend, no authentication, no cloud sync, and no integration with the existing Chrome extension. All content is static and embedded.

The target user is a designer who wants a quick diagnosis of their CV and portfolio. The interaction model is a card deck (Tinder-style swipe) because it is fast, tactile, and reduces cognitive load compared to long forms.

## Goals / Non-Goals

**Goals:**
- Deliver a polished, 60-second-to-value mobile experience on both iOS and Android
- Support two assessment decks (Currículo: 12 cards, Portfólio: 10 cards) with fixed order
- Persist deck progress locally so users can resume or retake assessments
- Provide a post-deck review of flagged items with actionable steps
- Collect local metrics (completion rate, return rate) to validate the format

**Non-Goals:**
- User authentication or accounts
- Cloud sync or cross-device state
- Integration with the Chrome extension
- AI-generated content or recommendations
- Weekly planning / roadmap features
- Push notifications
- Dark mode
- Support for PMs or non-designer roles

## Decisions

**React Native with Expo (bare workflow or managed)**
- *Rationale:* Fastest path to iOS + Android from a single codebase. Expo provides OTA updates, build automation, and easy native module linking. The MVP has no heavy native dependencies, so managed workflow is viable.
- *Alternative considered:* Flutter — rejected because the team/product context is already React/JS-oriented (Chrome extension).

**AsyncStorage for local persistence**
- *Rationale:* The data model is tiny (deck states, card responses, a few metrics). AsyncStorage is zero-config and sufficient. SQLite is overkill for ~22 boolean responses.
- *Alternative considered:* SQLite — kept as an escape hatch if data grows or structured queries are needed later.

**Static JSON for deck content**
- *Rationale:* All cards are known upfront, no server needed. A simple JSON file per deck keeps the build self-contained and offline-first.
- *Alternative considered:* Remote CMS — rejected due to backend scope and offline requirement.

**Reanimated + Gesture Handler for card swipe**
- *Rationale:* Smooth 60fps swipe and transition animations are a core UX promise (non-negotiable per requirements). These libraries are the Expo/community standard.
- *Alternative considered:* PanResponder from core RN — rejected because it is harder to get buttery-smooth physics and transitions.

**Bottom-sheet or inline expand for review screen**
- *Rationale:* Keeps users in context; no full navigation stack needed for reading details.

## Risks / Trade-offs

- **[Risk]** AsyncStorage has a 6 MB default limit on Android → *Mitigation:* Current data is < 50 KB; monitor and migrate to SQLite if needed.
- **[Risk]** Reanimated + Gesture Handler add native module complexity → *Mitigation:* Use Expo SDK versions that pre-include compatible versions; test on physical devices early.
- **[Risk]** No cloud sync means user loses data on uninstall → *Mitigation:* Accepted as MVP scope; add export/share in future iteration.
- **[Risk]** Static content requires an app store release to update cards → *Mitigation:* Use Expo OTA updates for copy changes; major content changes can ship via OTA without store review.
