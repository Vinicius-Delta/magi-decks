## Context

`HomeScreen` currently renders one header progress segment per deck using each deck's own `completed`/`answered` state. That allows segments to become active out of order when users enter a non-first deck before earlier decks.

The new behavior must preserve deck identity cues while changing progression semantics to ordered fill.

## Goals / Non-Goals

**Goals:**
- Ensure header progress rail fills left-to-right in sequence.
- Keep deck identity by applying each segment's corresponding deck color.
- Distinguish two statuses using tones of the same corresponding color:
- completed (strong tone),
- current in-progress (soft tone).
- Keep idle segments neutral.

**Non-Goals:**
- Reordering deck cards on HomeScreen.
- Changing deck completion storage semantics.
- Redesigning card visuals outside the header progress rail.

## Decisions

1. Ordered fill source of truth
- Decision: Drive segment status from ordered deck position and aggregate completion progression, not raw per-deck touched state.
- Rationale: The rail should communicate journey progression rather than independent deck activity.
- Alternative considered: Keep per-deck activity mapping; rejected because it causes out-of-order visual fill.

2. Deck-corresponding color mapping
- Decision: Segment at position `i` uses the color family of deck at position `i`.
- Rationale: Preserves deck identity while allowing ordered progression semantics.
- Alternative considered: Single accent color for all segments; rejected because it removes deck identity cues.

3. Two-tone status model
- Decision: Use a stronger tone for completed segments and a softer tone for exactly one current in-progress segment.
- Rationale: Provides clear state differentiation without introducing extra colors.
- Alternative considered: Same tone for completed and in-progress; rejected due to weaker status clarity.

## Risks / Trade-offs

- [Risk] Users may interpret ordered rail as strict required deck order. -> Mitigation: Keep deck cards fully selectable and do not block non-linear entry.
- [Risk] Tone contrast may be too subtle for some users. -> Mitigation: validate visual distinction for completed vs in-progress against current background and adjust opacity values if needed.
