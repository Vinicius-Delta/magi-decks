## Context

The homescreen already wraps each deck card in a `GestureDetector`, but the gesture only drives a tiny decorative drag envelope and never activates the deck. The actual deck-entry rules already live in `handleDeckPress(...)`, which decides whether to start/resume a diagnostic or open `Review` for a completed deck. The card screen already uses a thresholded horizontal pan pattern, so this change can stay local to `HomeScreen` and its motion helper while aligning interaction language across the diagnostic flow.

## Goals / Non-Goals

**Goals:**

- Add a real right-swipe activation path to homescreen deck cards.
- Preserve tap behavior and route swipe through the same primary-action logic already used by taps.
- Keep completed decks opening `Review` exactly as they do today.
- Reuse the card-screen gesture pattern closely enough that swipe behavior feels familiar and predictable.

**Non-Goals:**

- Do not add left-swipe actions, destructive shortcuts, or alternate deck outcomes.
- Do not redesign the home card visuals beyond the motion needed to support a real swipe.
- Do not change deck storage, metrics semantics, route types, or completed-deck behavior.

## Decisions

- **Reuse `handleDeckPress(...)` as the single activation path.**
  Right-swipe should call the same logic as tap instead of duplicating `markDeckStarted`, metric recording, and navigation rules inside the gesture handler. This keeps swipe and tap behavior consistent and avoids drift around completed-deck handling.

- **Replace the micro-drag clamp with a thresholded horizontal swipe.**
  The current helper values are tuned for decorative movement only. Homescreen cards should adopt a wider horizontal drag range and a commit threshold modeled on `CardScreen`, then spring back when the threshold is not crossed.

- **Keep the gesture one-directional for activation.**
  Only right-swipe should activate a home card. Left-drag can exist as transient motion, but it must never trigger navigation or side effects. This keeps the interaction simple and matches the requested product behavior.

- **Continue blocking accidental tap-on-release after a drag begins.**
  The existing press-block timing protects against the press firing immediately after a gesture. That safeguard should stay, but its thresholds should be adjusted to match the new swipe envelope so short drags cancel cleanly and committed swipes trigger only once.

- **Test at the screen-flow level instead of isolating gesture math only.**
  The most important regression surface is user-visible behavior: tap still works, right-swipe opens the expected destination, and completed decks still go to `Review`. A small helper test update is fine, but critical-path assertions should carry the main verification load.

## Risks / Trade-offs

- **Swipe threshold feels too sensitive or too hard to reach** -> Mitigation: base the threshold on the card-screen pattern rather than inventing a new interaction model.
- **Gesture release could trigger both swipe and press paths** -> Mitigation: keep the existing press-block mechanism and ensure successful swipes only invoke the shared activation path once.
- **Wider card translation could look visually noisy on the homescreen** -> Mitigation: keep rotation restrained and spring unfinished drags back quickly.
- **Web and native gesture behavior can diverge** -> Mitigation: mirror the current platform split already used in `CardScreen` for horizontal activation and vertical failure offsets.
