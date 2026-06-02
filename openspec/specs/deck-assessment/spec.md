## Purpose

Document the shared layout and title role contract for the deck assessment flow.
## Requirements
### Requirement: Home and card screens use a shared frame contract
The system SHALL render both `HomeScreen` and `CardScreen` using the same shared screen frame contract for outer spacing. The contract SHALL use `SPACING.screen` as the horizontal gutter, SHALL apply shared safe-area-aware vertical framing, and SHALL keep existing card interaction and navigation behavior unchanged.

#### Scenario: User views Home and Card screens in one session
- **WHEN** the user enters Home and then opens a deck to Card
- **THEN** both screens use the same horizontal gutter and vertical safe-area framing contract
- **AND** existing deck open, swipe, and response actions remain unchanged

#### Scenario: User runs the app on web
- **WHEN** Home and Card render on web
- **THEN** both screens follow the same centered foreground content width policy
- **AND** no native-only layout rule is applied to iOS or Android

### Requirement: Home and card screens use shared title roles
The system SHALL render the `HomeScreen` header title and the `CardScreen` deck header title using the shared screen-header title role defined by the app typography system. The system SHALL render the `CardScreen` card title using the shared prompt-title role, and that `CardScreen` title SHALL use the card's localized interrogative assessment variant rather than any action-oriented surface variant.

#### Scenario: User moves from Home into a deck
- **WHEN** the user views `HomeScreen` and then opens a deck in `CardScreen`
- **THEN** the Home header title and Card deck header title use the same shared screen-header title role
- **AND** the Card card title uses the shared prompt-title role
- **AND** the Card card title is shown in the localized interrogative assessment form

### Requirement: Card prompt titles keep compact fallback behavior
The system SHALL preserve compact fallback behavior for long `CardScreen` affirmations when the shared prompt-title role would otherwise exceed the intended line fit for the card layout.

#### Scenario: User opens a card with a long affirmation
- **WHEN** the current card affirmation would exceed the intended line fit at the default prompt-title treatment
- **THEN** the card uses the compact prompt-title fallback
- **AND** the rest of the card interaction and response behavior remains unchanged

### Requirement: Deck assessment supports bilingual content rendering
The system SHALL render deck-assessment interface copy and deck content in the active application locale for supported languages `pt-BR` and `en`. Deck localization SHALL include `title`, an interrogative card-title variant for assessment, an imperative card-title variant for follow-up surfaces, `dica`, and `passos` while preserving existing deck IDs, card IDs, card order, and diagnostic behavior.

#### Scenario: User starts an assessment in English
- **WHEN** the active locale is `en` and the user opens a deck
- **THEN** the deck title, interrogative card title, tip text, guidance steps, and assessment action labels are shown in English
- **AND** the imperative variant for that same card is also available in English for derived follow-up surfaces
- **AND** answer handling, progress tracking, and review eligibility behave exactly as before

#### Scenario: User switches back to Portuguese
- **WHEN** the active locale is changed to `pt-BR`
- **THEN** deck-assessment copy and both localized card-title variants render in Portuguese
- **AND** previously stored answers continue to map to the same deck and card IDs

### Requirement: Card screen echoes deck identity with softened palette cues
The system SHALL render `CardScreen` with deck-specific visual cues derived from the selected deck's `HomeScreen` palette. These cues SHALL be softer than the corresponding home deck card treatment and SHALL preserve the card screen's paper-led readability, stacked-card clarity, and existing interaction semantics.

#### Scenario: User opens the Curriculo deck
- **WHEN** the user opens the `curriculo` deck in `CardScreen`
- **THEN** the card presentation includes softened `curriculo`-specific color cues
- **AND** the treatment remains calmer than the `HomeScreen` deck card for `curriculo`
- **AND** the card content remains readable on a paper-led surface

#### Scenario: User opens different decks
- **WHEN** the user opens `portfolio` or `linkedin` in `CardScreen`
- **THEN** each deck renders with its own softened deck-specific visual cues
- **AND** the card screen keeps the same navigation, swipe behavior, and response semantics for every deck

#### Scenario: User responds to a card
- **WHEN** the user views or taps the detached response buttons on `CardScreen`
- **THEN** response button styling continues to communicate semantic action states rather than deck identity
- **AND** the softer deck cues do not replace confirmation or needs-work state colors

### Requirement: Home screen deck progress rail uses ordered fill with deck-corresponding tones
The system SHALL render one top-header progress segment per deck on `EntryRitual` and SHALL NOT render the old HomeScreen footer rail. `EntryRitual` SHALL provide a Home-like top header row whose centered slot occupies the same vertical position Home uses for its title, and the rail SHALL occupy that centered slot. Each segment SHALL fill proportionally using that deck's own confirmed saved progress ratio of `ja-fiz/total`, independent of progress recorded in other decks. Each segment SHALL use the corresponding deck color family for its position and SHALL expose two status tones: a stronger tone only when every card in the deck is confirmed `ja-fiz`, and a softer tone for a partially confirmed deck. Each segment SHALL keep a neutral idle track, and decks with zero confirmed cards SHALL render with no visible fill even when one or more cards are answered `preciso-melhorar`.

#### Scenario: User starts a non-first deck before the first deck
- **WHEN** the user records progress in a later deck while an earlier ordered deck remains untouched
- **THEN** the later deck's Entry Ritual header segment renders a partial proportional fill based on its own confirmed `ja-fiz/total` ratio
- **AND** the earlier untouched deck remains an idle track with no visible fill

#### Scenario: User has completed at least one deck and is progressing to next
- **WHEN** one deck is fully confirmed with `ja-fiz` responses and another deck has only some cards confirmed
- **THEN** the fully confirmed deck's Entry Ritual header segment renders at full width using its corresponding strong tone
- **AND** the partially confirmed deck's Entry Ritual header segment renders at partial width using its corresponding soft tone
- **AND** decks with no confirmed cards remain neutral idle tracks

#### Scenario: User answers a card as needs-work
- **WHEN** a deck has one or more saved `preciso-melhorar` responses and zero saved `ja-fiz` responses
- **THEN** that deck's Entry Ritual header segment remains an idle track with no visible fill
- **AND** the deck can still remain otherwise answered or completed outside the rail

#### Scenario: User opens Entry Ritual
- **WHEN** the user opens `EntryRitual` in any ritual state
- **THEN** the screen shows a Home-like top header row before the countdown banner or state card
- **AND** the progress rail is centered in the same vertical slot Home uses for its title
- **AND** HomeScreen no longer shows the footer rail

### Requirement: Native deck assessment transitions provide committed haptic feedback
The system SHALL provide soft native haptic feedback on iOS and Android for committed core diagnostic transitions. These haptics SHALL mirror the diagnostic feedback semantics already used by the product: `deck-start` when the app commits to opening or resuming an assessment deck, `answer-confirm` when evidence is committed as present, `answer-flag` when evidence is committed for review, and `deck-complete` when the final card response is committed and the app transitions to Review. Haptics SHALL NOT fire on web, drag progress, hover, scroll, decorative animation, press-down alone, or cancelled gestures. Reduced-motion preference SHALL NOT disable these committed haptics by itself.

#### Scenario: User opens a deck on native
- **WHEN** the user taps a deck card or completes a right-swipe that commits deck entry on iOS or Android
- **THEN** the app fires one soft `deck-start` haptic when deck entry or resume is committed
- **AND** no haptic fires during the drag itself or before the deck-open decision is committed

#### Scenario: User commits a card answer on native
- **WHEN** the user commits `Ja fiz` or `Preciso melhorar` for the current card on iOS or Android
- **THEN** the app fires one soft `answer-confirm` or `answer-flag` haptic after the response commit succeeds
- **AND** the response continues to advance the assessment with the existing navigation and storage behavior

#### Scenario: User completes the final card on native
- **WHEN** the user commits the final remaining card response on iOS or Android
- **THEN** the app fires one soft `deck-complete` haptic when the final response commit completes and the app transitions to Review
- **AND** the completion haptic fires only once for that completion transition

#### Scenario: User explores without committing or uses web
- **WHEN** the user drags without crossing the activation threshold, cancels a gesture, presses without a successful commit, or uses the web app
- **THEN** the app does not fire a diagnostic haptic

### Requirement: HomeScreen completed deck counters show a completion sparkle
The system SHALL render a decorative completion sparkle inside the `HomeScreen` deck counter pill when a deck is completed. The sparkle SHALL appear immediately to the right of the localized `answered/total` counter text, SHALL render on both hero deck cards and overflow deck cards, and SHALL NOT appear for incomplete decks. The sparkle treatment SHALL remain decorative only and SHALL NOT change deck actions, progress calculation, navigation, or copy.

#### Scenario: Completed hero deck shows sparkle
- **WHEN** a hero deck card on `HomeScreen` has `answered` equal to `total`
- **THEN** its counter pill shows the completed `answered/total` value with a decorative sparkle on the right side
- **AND** the deck keeps its existing completed card actions and accessibility semantics

#### Scenario: Completed overflow deck shows sparkle
- **WHEN** an overflow deck card on `HomeScreen` has `answered` equal to `total`
- **THEN** its smaller counter pill shows the completed `answered/total` value with the same decorative sparkle on the right side
- **AND** incomplete overflow deck counters continue to render without a sparkle

#### Scenario: Reduced motion keeps sparkle static
- **WHEN** reduced motion is enabled and a HomeScreen deck is completed
- **THEN** the completed counter still shows the decorative sparkle
- **AND** the sparkle renders without looping motion
