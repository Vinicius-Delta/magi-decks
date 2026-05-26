## Context

`ReviewScreen` already has a strong stacked-card language for flagged items, but the all-approved branch currently depends on text and the existing retake action. The product design system emphasizes warm paper surfaces, dark ink structure, restrained success color, and the diagnostic deck as the signature metaphor.

## Goals / Non-Goals

**Goals:**

- Make the all-approved state visually distinct and more rewarding than the current text-only result.
- Use a closed completed-deck metaphor that fits the app's deck-based diagnostic model.
- Preserve the existing shared review frame, localized copy behavior, retake flow, navigation behavior, and reduced-motion support.

**Non-Goals:**

- Redesign the flagged-item review list.
- Add new navigation, storage, data models, analytics, or dependencies.
- Use trophy, certificate, approval seal, confetti, generic badge, or motivational celebration patterns.

## Decisions

- Build the success visual as native React Native layout plus existing SVG primitives where useful. This keeps the visual editable, token-driven, and dependency-free.
- Render the completed-deck panel only when `flaggedCards.length === 0`. Flagged review items and their expansion behavior remain untouched.
- Use existing tokens for the visual language: paper surfaces for the deck layers, dark ink for structure, and success/ember colors only as completion accents.
- Keep the visual stronger than the current state by giving the closed deck meaningful central weight, but contain it within the review content frame so it still reads as a diagnostic summary.
- Reuse the existing reduced-motion path: normal motion can fade/slide the panel with the current entrance rhythm, while reduced motion renders it without staged movement.

## Risks / Trade-offs

- The success state could become too celebratory -> Keep copy diagnostic, use restrained color, and avoid trophy/confetti/certificate metaphors.
- The visual could compete with the retake action -> Place the retake action below the panel with current spacing and preserve its existing affordance.
- Count or localized copy could overflow on small screens -> Keep labels short, use existing typography scale, and verify narrow mobile layouts.
- The deck illustration could look like a new interactive card -> Keep it non-interactive, centered, and visually distinct from tappable review items.
