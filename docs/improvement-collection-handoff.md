# Improvement Collection Handoff

## Purpose

This handoff defines the first Improvement Collection screen for Gap Assessment. The screen gives users one read-only place to review cards they have flagged for improvement across visible assessment decks.

The first visual treatment is a 3D carousel. That carousel is presentation only; the product concept is the Improvement Collection.

## Product Rules

- The Global Navigation includes two top-level destinations: Deck Catalog and Improve.
- Improve is the user-facing nav label for the Improvement Collection.
- The Improve destination is always visible in Global Navigation.
- The Improve nav item does not show a flagged-card count or badge.
- Global Navigation appears only on top-level screens.
- Global Navigation does not appear inside an active Assessment Deck.
- The Improvement Collection is read-only in the first version.
- Users cannot mark cards as improved directly from the Improvement Collection.
- The Improvement Collection uses the current user/session's local saved progress.
- The Improvement Collection does not depend on server or account sync.
- The Improvement Collection includes only currently visible First-Class Decks.
- Hidden, removed, or non-first-class decks do not contribute cards.

## Card Inclusion Rules

- Include answered Cards flagged for improvement from the latest local saved progress of each visible First-Class Deck.
- Include flagged cards from incomplete decks when those cards have already been answered.
- Do not include unanswered future cards from incomplete decks.
- If a card is changed from flagged to confirmed inside a deck, remove it from the Improvement Collection.
- Use Card ID for stable saved-answer matching.
- Do not identify saved answers by card position, carousel index, or prompt text.

## Ordering Rules

- Present cards as a Deck-Ordered Collection.
- Order source decks by Deck Catalog order.
- Within each source deck, preserve the original Card order.
- Do not order cards by completion time, severity, or flagged time.
- Decks with no flagged cards are omitted from the carousel.

## Card Display

- Each carousel card shows the full Card content.
- Do not reduce cards to only the Diagnostic Prompt.
- Each carousel card shows a Source Deck Title using the same title pattern as the Card screen.
- The Source Deck Title should identify the Assessment Deck the card came from.

## Carousel Interaction

- Use swipe or drag gestures to move through cards.
- Support keyboard arrow navigation.
- Do not show next or previous buttons in the first version.
- Do not auto-rotate the carousel.
- Do not loop infinitely.
- Stop navigation at the first and last card.
- Carousel position persistence is optional only if it is trivial to implement.

## Blank States

### Unstarted Improvement State

Show this when the Improvement Collection is opened before any Assessment Deck has local saved progress.

This state means there is no diagnostic history yet.

### Clear Improvement State

Show this when at least one Assessment Deck has local saved progress and no latest saved progress contains Cards flagged for improvement.

This state means the user has diagnostic history, but there are currently no flagged cards to review.

## Out Of Scope

- Marking cards as improved from Improve.
- Visible carousel buttons.
- Flagged-card count badges in Global Navigation.
- Server sync or account-level aggregation.
- Multi-user or multi-profile aggregation.
- Historical result browsing.
- Including hidden or removed decks.
- Severity ranking.
- Automatic carousel motion.

## Implementation Acceptance Checklist

- Global Navigation appears on top-level screens and includes Deck Catalog plus Improve.
- Global Navigation is absent from active Assessment Deck screens.
- Improve is always visible and has no count badge.
- Opening Improve before any local saved progress shows the Unstarted Improvement State.
- Opening Improve with saved progress but no flagged cards shows the Clear Improvement State.
- Opening Improve with flagged answered cards shows a 3D carousel.
- The carousel includes flagged answered cards from incomplete and completed visible First-Class Decks.
- Unanswered cards do not appear.
- Hidden or removed decks do not contribute cards.
- Cards are ordered by Deck Catalog order, then original Card order.
- Saved answers are matched by Card ID.
- Each carousel card shows a Source Deck Title and full Card content.
- The carousel responds to swipe or drag gestures.
- The carousel responds to keyboard arrows.
- The carousel stops at the first and last card.
- The carousel does not auto-rotate or loop.
- No visible carousel navigation buttons are present.
- Changing a card from flagged to confirmed in a deck removes it from Improve after saved progress updates.

## Open Implementation Notes

- Confirm the existing saved progress shape before implementation.
- If saved progress is not currently keyed by Card ID, add the smallest migration or adapter needed to support stable Card identity.
- Reuse the existing Card screen title/content rendering pattern where practical.
- Keep the 3D carousel readable with full card content; presentation should not compete with comprehension.
- Treat carousel position persistence as polish only if the current navigation/state setup makes it trivial.
