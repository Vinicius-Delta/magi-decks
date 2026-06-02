## Context

`HomeScreen` already computes deck answer state from saved responses, and the progress rail semantics are now confirmed-card based. The next refinement is placement: the rail should no longer live as a footer on Home, and should instead sit at the top of `EntryRitual` (`Agir`) in the same vertical slot Home uses for its centered title.

The relevant implementation spans `GapAssessment/src/screens/HomeScreen.tsx` and `GapAssessment/src/screens/ImprovementCollectionScreen.tsx`. The existing deck color families and saved progress calculations remain the single source of truth.

## Goals / Non-Goals

**Goals:**
- Render the confirmed progress rail at the top of `EntryRitual` in a Home-like header row.
- Use each deck's confirmed `ja-fiz` responses and `total` card count to derive a proportional fill ratio per segment.
- Preserve the current deck order and deck-corresponding color families.
- Keep completed decks visually stronger than partially completed decks.
- Remove the old Home footer rail so the signal exists in only one place.
- Avoid changes to copy, navigation, storage, deck actions, or card layout below the new header row.

**Non-Goals:**
- Adding new progress bars inside hero cards or overflow cards.
- Changing how deck completion is calculated or stored.
- Reworking `EntryRitual` card states or interaction flow beyond the new header row.
- Introducing new animation systems, dependencies, or accessibility flows.

## Decisions

### 1. Keep confirmed per-deck ratio semantics

Each segment will continue deriving its fill directly from that deck's confirmed `ja-fiz / total` ratio, clamped between `0` and `1`.

Why this approach:
- It matches the user's expectation of a "true progress bar."
- It uses data the screen already computes.
- It removes the mismatch where started later decks still appear empty while also making the rail represent confirmed progress rather than any recorded answer.

Alternative considered:
- Revert to answered-card progress after the move.
This was rejected because the user explicitly wants confirmed progress to remain the rail semantic.

### 2. Move the rail to Entry Ritual and remove it from Home
The rail will render in `EntryRitual` inside a dedicated top header row that mirrors Home’s title-row height and vertical position. `HomeScreen` will stop rendering the footer rail entirely.

Why this approach:
- It places deck progress next to the ritual workflow where it is most actionable.
- It avoids showing the same progress signal in two separate surfaces.
- It gives `EntryRitual` a stable top frame without disturbing the countdown, focus card, or footer actions.

Alternative considered:
- Keep the rail on Home and duplicate it on Entry Ritual.
This was rejected because duplicated progress surfaces would compete visually and risk drift.

### 3. Mirror Home’s top-row slot instead of embedding the rail in the countdown block

`EntryRitual` will get a dedicated top header row with the same minimum height and centered-slot pattern as Home. The rail sits in the centered slot, while a left-side placeholder keeps it visually centered even when no back/menu control is rendered there. The existing countdown and reminder hint remain below the new row.

Why this approach:
- It satisfies the request for the same vertical position as Home’s title.
- It avoids overloading the countdown banner with a second meaning.
- It keeps the focus-state stack and state cards below the header unchanged.

Alternative considered:
- Put the rail inside the existing `focusHeader`.
This was rejected because the rail would no longer occupy the Home title slot and would visually merge with the countdown/reminder system.

### 4. Preserve current tone semantics with ratio-aware fills

Each segment will continue using its corresponding deck color family. Segments use the stronger confirmed tone only when every card in the deck is confirmed `ja-fiz`. Partial segments use the softer in-progress tone at partial width. Empty segments keep the idle track with no visible fill, including decks whose saved answers are only `preciso-melhorar`.

## Risks / Trade-offs

- Ratio precision could expose uneven visual widths for very small decks -> Clamp ratios and rely on the existing confirmed-response calculation to keep behavior consistent.
- A deck with zero cards would create a divide-by-zero edge case -> Guard with a `0` ratio when `total <= 0`, even though current decks are populated.
- A fully answered deck can still show a partial rail if some cards are `preciso-melhorar` -> Keep the `answered/total` counter pill and existing completed-deck behavior unchanged so completion and confirmation remain distinct signals.
- A new top row on `EntryRitual` could crowd the first state element -> Mirror Home’s row height and let the countdown/reminder block stay directly underneath rather than nesting the rail into it.

## Migration Plan

No data migration is required. The change is a local screen-rendering update backed by existing saved progress values. Rollback is straightforward: restore the Home footer rail and remove the Entry Ritual header row if the new placement proves unclear.

## Open Questions

- None at proposal time.
