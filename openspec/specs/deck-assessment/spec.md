## Purpose

Define shared layout, titles, localization, deck cues, progress rail, haptics, and completion sparkle for Home and Card assessment flow.

## Requirements

### Requirement: Home and Card use a shared frame contract
The system SHALL render `HomeScreen` and `CardScreen` with the same shared outer screen frame. The contract SHALL use `SPACING.screen` horizontal gutters, shared safe-area-aware vertical framing, and preserve existing card interaction and navigation behavior.

#### Scenario: User views Home then Card
- **WHEN** the user enters Home and opens a deck to Card
- **THEN** both screens use the same horizontal gutter and vertical safe-area framing
- **AND** deck open, swipe, and response actions remain unchanged

#### Scenario: User runs app on web
- **WHEN** Home and Card render on web
- **THEN** both screens follow the same centered foreground content-width policy
- **AND** no native-only layout rule is applied to iOS or Android

### Requirement: Home and Card use shared title roles
The system SHALL render `HomeScreen` header title and `CardScreen` deck header title with the shared screen-header title role. `CardScreen` card title SHALL use the shared prompt-title role and the card's localized interrogative assessment variant, not any action-oriented variant.

#### Scenario: User moves from Home into deck
- **WHEN** the user views `HomeScreen` and opens a deck in `CardScreen`
- **THEN** Home header and Card deck header use the same shared screen-header title role
- **AND** Card title uses shared prompt-title role
- **AND** Card title uses the localized interrogative assessment form

### Requirement: Card prompt titles keep compact fallback
The system SHALL preserve compact fallback behavior for long `CardScreen` affirmations when the normal prompt-title treatment would exceed intended line fit.

#### Scenario: Card has long affirmation
- **WHEN** current card affirmation would exceed intended line fit at default prompt-title
- **THEN** the card uses compact prompt-title fallback
- **AND** other card behavior stays unchanged

### Requirement: Deck assessment supports bilingual rendering
The system SHALL render deck-assessment UI copy and deck content in active locale for `pt-BR` and `en`. Deck localization SHALL include `title`, interrogative assessment card title, imperative follow-up card title, `dica`, and `passos`, while preserving deck IDs, card IDs, card order, and diagnostic behavior.

#### Scenario: User starts assessment in English
- **WHEN** active locale is `en` and the user opens a deck
- **THEN** deck title, interrogative card title, tip text, steps, and action labels appear in English
- **AND** the imperative variant is also available in English for follow-up surfaces
- **AND** answer handling, progress tracking, and review eligibility behave as before

#### Scenario: User switches back to Portuguese
- **WHEN** active locale changes to `pt-BR`
- **THEN** deck-assessment copy and both title variants render in Portuguese
- **AND** stored answers still map to the same deck and card IDs

### Requirement: Card screen echoes deck identity with softened palette cues
The system SHALL render `CardScreen` with deck-specific visual cues derived from the selected deck's `HomeScreen` palette. These cues SHALL be softer than Home deck treatment and SHALL preserve paper-led readability, stacked-card clarity, and existing interaction semantics.

#### Scenario: User opens Curriculo deck
- **WHEN** the user opens `curriculo` in `CardScreen`
- **THEN** the card uses softened `curriculo` color cues
- **AND** the treatment stays calmer than `HomeScreen` `curriculo`
- **AND** content remains readable on paper-led surface

#### Scenario: User opens different decks
- **WHEN** the user opens `portfolio` or `linkedin`
- **THEN** each deck uses its own softened deck cues
- **AND** navigation, swipe behavior, and response semantics stay the same

#### Scenario: User responds to a card
- **WHEN** the user views or taps detached response buttons on `CardScreen`
- **THEN** button styling still communicates semantic action states rather than deck identity
- **AND** softer deck cues do not replace confirm or needs-work colors

### Requirement: Deck progress rail uses ordered fill with deck tones
The system SHALL render one top-header progress segment per deck on `EntryRitual` and SHALL NOT render the old Home footer rail. `EntryRitual` SHALL provide a Home-like top header row whose centered slot matches Home title position, and the rail SHALL occupy that slot. Each segment SHALL fill proportionally using that deck's own confirmed `ja-fiz/total` ratio only. Each segment SHALL use that deck's color family and two tones: stronger when every card is `ja-fiz`, softer when only partially confirmed. Each segment SHALL keep a neutral idle track, and decks with zero confirmed cards SHALL show no visible fill even if some cards are answered `preciso-melhorar`.

#### Scenario: User starts a later deck first
- **WHEN** the user records progress in a later deck while an earlier ordered deck remains untouched
- **THEN** the later deck's Entry Ritual header segment shows partial fill from its own `ja-fiz/total` ratio
- **AND** the earlier untouched deck stays an idle track with no fill

#### Scenario: One deck complete, another partial
- **WHEN** one deck is fully confirmed with `ja-fiz`
- **AND** another deck has only some cards confirmed
- **THEN** the completed deck segment renders full width with strong tone
- **AND** the partial deck segment renders partial width with soft tone
- **AND** decks with no confirmed cards remain neutral idle tracks

#### Scenario: User answers only needs-work
- **WHEN** a deck has one or more `preciso-melhorar` responses and zero `ja-fiz`
- **THEN** that deck's segment remains an idle track with no visible fill
- **AND** the deck can still be otherwise answered or completed outside the rail

#### Scenario: User opens Entry Ritual
- **WHEN** the user opens `EntryRitual` in any ritual state
- **THEN** the screen shows a Home-like top header row before countdown banner or state card
- **AND** the rail is centered in the same vertical slot Home uses for its title
- **AND** HomeScreen no longer shows the footer rail

### Requirement: Native deck assessment transitions provide committed haptic feedback
The system SHALL provide soft native haptic feedback on iOS and Android for committed diagnostic transitions: `deck-start` when opening or resuming a deck, `answer-confirm` when committing evidence present, `answer-flag` when committing evidence for review, and `deck-complete` when the final card response commits and transitions to Review. Haptics SHALL NOT fire on web, drag progress, hover, scroll, decorative animation, press-down alone, or canceled gestures. Reduced-motion preference alone SHALL NOT disable these haptics.

#### Scenario: User opens a deck on native
- **WHEN** the user taps a deck card or completes a right-swipe that commits deck entry on iOS or Android
- **THEN** the app fires one soft `deck-start` haptic on commit
- **AND** no haptic fires during drag or before commit

#### Scenario: User commits a card answer on native
- **WHEN** the user commits `Ja fiz` or `Preciso melhorar` on iOS or Android
- **THEN** the app fires one soft `answer-confirm` or `answer-flag` haptic after commit succeeds
- **AND** assessment flow continues with existing navigation and storage behavior

#### Scenario: User completes final card on native
- **WHEN** the user commits the final remaining card response on iOS or Android
- **THEN** the app fires one soft `deck-complete` haptic when final commit completes and Review opens
- **AND** it fires only once for that completion transition

#### Scenario: User explores without committing or uses web
- **WHEN** the user drags without crossing threshold, cancels a gesture, presses without commit, or uses web
- **THEN** the app fires no diagnostic haptic

### Requirement: HomeScreen completed deck counters show a completion sparkle
The system SHALL render a decorative completion sparkle inside the `HomeScreen` deck counter pill when a deck is completed. The sparkle SHALL appear immediately to the right of localized `answered/total` text, on both hero and overflow deck cards, and SHALL NOT appear for incomplete decks. It SHALL remain decorative only.

#### Scenario: Completed hero deck shows sparkle
- **WHEN** a hero deck card on `HomeScreen` has `answered` equal to `total`
- **THEN** its counter pill shows completed `answered/total` with decorative sparkle on the right
- **AND** existing deck actions and accessibility semantics stay unchanged

#### Scenario: Completed overflow deck shows sparkle
- **WHEN** an overflow deck card on `HomeScreen` has `answered` equal to `total`
- **THEN** its smaller counter pill shows completed `answered/total` with the same decorative sparkle
- **AND** incomplete overflow counters show no sparkle

#### Scenario: Reduced motion keeps sparkle static
- **WHEN** reduced motion is enabled and a HomeScreen deck is completed
- **THEN** the counter still shows the decorative sparkle
- **AND** the sparkle renders without looping motion

### Requirement: Deck assessment screens use shared buttons and cards
The system SHALL render Home and Card production surfaces using the shared button and card component vocabulary. Home deck summaries SHALL use the shared deck summary card role. Card assessment prompts SHALL use the shared stacked paper card, diagnostic prompt card, segmented progress, and decision action components while preserving existing assessment behavior.

#### Scenario: User opens a deck from Home
- **WHEN** the user views Home and opens an assessment deck
- **THEN** the Home deck card is rendered through the shared deck summary card role
- **AND** the Card screen prompt is rendered through shared stacked paper and diagnostic prompt components
- **AND** existing deck open, response, progress, storage, and navigation behavior remains unchanged

#### Scenario: User answers a card
- **WHEN** the user taps `Ja fiz` or `Preciso melhorar` on Card
- **THEN** the response actions are rendered through the shared decision button variants
- **AND** the response continues to save and advance with the existing behavior

### Requirement: Deck assessment uses centralized deck themes
The system SHALL obtain deck identity colors for Home and Card from the shared deck theme module. Home and Card SHALL NOT define separate production maps for `curriculo`, `portfolio`, or `linkedin` deck colors.

#### Scenario: User opens different decks
- **WHEN** the user opens `curriculo`, `portfolio`, or `linkedin`
- **THEN** Home and Card obtain deck-specific surface, border, muted, and accent values from the same shared deck theme source
- **AND** semantic response colors continue to represent answer states rather than deck identity

### Requirement: Deck assessment local styles are limited to behavior and composition
The system SHALL keep Home and Card screen-local styles limited to layout placement, animation-specific values, and screen-specific composition that cannot be represented by shared UI components.

#### Scenario: Implementation reviews Home and Card styles
- **WHEN** production Home or Card styles are inspected
- **THEN** repeated button skins, card shells, progress segment styles, back icon button styles, and deck theme maps are not defined locally
- **AND** screen-specific animation and gesture styles may remain local

### Requirement: Home deck cards use progress-based resting tilt
The system SHALL render each `HomeScreen` deck summary card with a resting rotation derived from that deck's saved progress and its position in the Deck Catalog order. Resting tilt magnitude SHALL be proportional to pending work, where `pending work = unanswered cards + cards answered preciso-melhorar`, with both counts weighted equally. The system SHALL use `1.2°` as the maximum resting tilt magnitude for a deck with zero saved answers. When every card in a deck is answered `ja-fiz`, resting tilt for that deck SHALL be `0°`. Decks with only partial `ja-fiz` progress or with one or more `preciso-melhorar` responses SHALL retain proportional resting tilt. Even catalog indexes (`0`, `2`, `4`, …) SHALL lean positive. Odd catalog indexes (`1`, `3`, `5`, …) SHALL lean negative. The rule SHALL apply to hero and overflow deck cards. Resting tilt SHALL remain separate from swipe drag rotation and SHALL NOT change deck open, review, storage, or answer semantics.

#### Scenario: Untouched deck shows maximum resting tilt
- **WHEN** a deck has no saved answers
- **THEN** its Home deck card resting tilt magnitude is `1.2°`
- **AND** even-index decks lean positive
- **AND** odd-index decks lean negative

#### Scenario: Confirmed progress reduces resting tilt
- **WHEN** a deck has some cards answered `ja-fiz` and the remaining cards are unanswered or answered `preciso-melhorar`
- **THEN** its Home deck card resting tilt magnitude equals `1.2° × (pending work / total cards)`
- **AND** the tilt sign follows the deck catalog index rule

#### Scenario: Fully confirmed deck rests flat
- **WHEN** every card in a deck is answered `ja-fiz`
- **THEN** that deck's Home card resting tilt is `0°`
- **AND** existing completed-deck actions and sparkle behavior remain unchanged

#### Scenario: Completed deck with flagged cards keeps partial tilt
- **WHEN** a deck has every card answered
- **AND** at least one saved response is `preciso-melhorar`
- **THEN** its Home deck card resting tilt remains proportional to flagged-card count
- **AND** the deck can still behave as completed for review actions

#### Scenario: Overflow deck follows the same tilt rule
- **WHEN** an overflow deck card renders below the hero deck list
- **THEN** it uses the same pending-work formula and catalog-index sign rule as hero decks

### Requirement: Home deck resting tilt updates respect motion preference
The system SHALL update Home deck resting tilt when saved deck progress changes after the user returns to `HomeScreen`. In normal motion, resting-tilt changes SHALL animate with a restrained spring. When reduced motion is enabled, resting-tilt changes SHALL snap directly to the target angle without spring transition. Existing portfolio decorative gradient breathing on the middle hero deck SHALL remain unchanged.

#### Scenario: User confirms a card and returns to Home
- **WHEN** the user commits `ja-fiz` on a card
- **AND** returns to `HomeScreen` with updated saved progress
- **THEN** that deck's resting tilt updates to the new pending-work value
- **AND** normal motion uses a restrained spring transition

#### Scenario: Reduced motion snaps resting tilt
- **WHEN** reduced motion is enabled
- **AND** Home reloads updated deck progress
- **THEN** each affected deck card resting tilt updates directly to the target angle
- **AND** no spring transition is used for the resting-tilt change

#### Scenario: Portfolio decorative motion remains
- **WHEN** the portfolio hero deck card is visible on Home
- **THEN** its existing decorative gradient breathing motion still runs
- **AND** resting tilt remains driven by pending-work progress
