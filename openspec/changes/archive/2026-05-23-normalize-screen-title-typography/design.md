## Context

`GapAssessment` already has a defined typography direction in `DESIGN.md` and tokenized scale values in `src/theme/tokens.ts`, but the four main navigator screens do not apply those roles consistently. Today the flow mixes a large semibold home header, a smaller review header, a separate card deck header, and bespoke onboarding/card prompt styles. The result is not a missing type system, it is drift in how screen-level and prompt-level titles are mapped to that system.

This change is cross-cutting because it touches the shared theme layer and four separate screens. It benefits from a short design document so implementation stays narrow and does not accidentally normalize unrelated title treatments such as Home deck cards or stacked review items.

## Goals / Non-Goals

**Goals:**
- Introduce one shared title role for screen headers across Home, Card, and Review.
- Introduce one shared title role for prompt-style titles across Onboarding and the Card affirmation.
- Reuse the existing theme layer and typography direction rather than inventing a new component system.
- Preserve current compact fallback behavior for long prompt titles.
- Keep user-facing flows and interactions unchanged.

**Non-Goals:**
- Normalizing every large text element in the app.
- Changing Home deck card titles.
- Changing stacked review item titles.
- Rewriting copy, motion timing, spacing, or layout contracts except for minimal adjustments required to support the shared title styles.
- Introducing a reusable `Text` wrapper component unless implementation reveals a concrete need.

## Decisions

### 1. Use a 2-tier semantic title system

The implementation will define two shared roles:
- `screenHeaderTitle`: the shared style for the Home header title, Card deck header title, and Review heading
- `promptTitle`: the shared style for the Onboarding step title and Card affirmation title

This keeps the normalization aligned with the actual UI roles instead of forcing one identical style across every large title.

Alternative considered:
- One universal title style for all screens. Rejected because screen headers and in-card prompts serve different jobs and already have different copy lengths and emphasis needs.

### 2. Put shared title styles in the existing theme layer

The shared title roles should live in the theme layer beside the current tokens so screens can consume one source of truth for font family, weight, size, line height, and letter spacing. A small exported style contract is enough.

Alternative considered:
- Create a new shared `Text` component. Rejected because the change is primarily a style normalization pass, and a component abstraction would be unnecessary unless additional shared behavior emerges.

### 3. Preserve compact fallback only for prompt titles

Long prompt content already relies on compact variants in Onboarding and Card. That behavior remains, but it will be defined as a compact version of the shared prompt-title role instead of separate bespoke styles in each screen.

Alternative considered:
- Remove the compact fallback and rely on wrapping alone. Rejected because the current specs explicitly protect title fit behavior for long card prompts.

## Risks / Trade-offs

- Shared title roles may slightly change line breaks on smaller screens -> Keep compact prompt fallback and verify representative long-title cases.
- Moving styles into the theme layer could encourage over-normalization later -> Limit the exported contract to the two title roles in scope for this change.
- Review header and Home header may feel less distinct after normalization -> Use a shared role for hierarchy consistency while leaving surrounding layout and supporting text untouched.
