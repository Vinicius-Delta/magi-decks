---
name: Gap Assessment
description: Warm paper diagnostic interface for job-search material reviews
sourceOfTruth: GapAssessment/src/theme/tokens.ts
colors:
  ink: "#2A231E"
  ember: "#93AD8F"
  ember-glow: "rgba(88, 112, 82, 1)"
  curriculo-surface: "#F8E8DB"
  curriculo-surface-muted: "#F1D8C2"
  curriculo-border: "#D8B594"
  curriculo-accent: "#986245"
  portfolio-surface: "#E5EBDD"
  portfolio-surface-muted: "#D7E1CF"
  portfolio-border: "#B7C2AE"
  portfolio-accent: "#6E806A"
  linkedin-surface: "#E2E9F1"
  linkedin-surface-muted: "#D2DCE7"
  linkedin-border: "#B0BEC9"
  linkedin-accent: "#627487"
  ash: "#9A8D82"
  ash-cool: "#A99D93"
  singed: "#DCD1C7"
  paper-burn: "#F4EEE7"
  paper-singed: "#EDE5DA"
  ritual-pause: "#FAF4EB"
  inverse-text: "#F7F1E7"
  dark-surface: "#302722"
  heavy-rule: "#332A24"
  success-surface: "#DDE8D8"
  warning-surface: "#F1E5D6"
  warning-fill: "#B6926E"
  canvas: "#FAF3EA"
  surface: "#FFFDF8"
  text-muted: "#7C6F63"
  text-secondary: "#695D52"
  body-slate: "#544A42"
  hairline: "#E4DAD0"
typography:
  screen-header-title:
    fontFamily: "WorkSans_600SemiBold"
    fontSize: "32px"
    lineHeight: "38px"
    letterSpacing: "-0.6px"
  prompt-title:
    fontFamily: "WorkSans_600SemiBold"
    fontSize: "24px"
    lineHeight: "30px"
    letterSpacing: "-0.5px"
  prompt-title-compact:
    fontSize: "20px"
    lineHeight: "26px"
  body:
    fontFamily: "WorkSans_400Regular"
    fontSize: "14px"
    lineHeight: "22px"
  label:
    fontFamily: "WorkSans_600SemiBold"
    fontSize: "13px"
    lineHeight: "18px"
rounded:
  sm: "4px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  soft: "18px"
  soft-card: "24px"
  pill: "999px"
spacing:
  xs: "4px"
  xxs: "6px"
  sm: "8px"
  compact: "10px"
  md: "12px"
  dense: "14px"
  lg: "16px"
  inset: "18px"
  xl: "20px"
  xxl: "24px"
  block: "28px"
  xxxl: "32px"
  screen: "24px"
  section: "40px"
components:
  app-button-primary:
    backgroundColor: "{colors.success-surface}"
    borderColor: "{colors.ember}"
    textColor: "{colors.ink}"
    minHeight: "48px"
  app-button-secondary:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    textColor: "{colors.ink}"
    minHeight: "48px"
  app-button-warning:
    backgroundColor: "{colors.warning-surface}"
    borderColor: "{colors.warning-fill}"
    textColor: "{colors.ink}"
    minHeight: "48px"
  app-button-decision-yes:
    backgroundColor: "{colors.success-surface}"
    borderColor: "{colors.ember}"
    textColor: "{colors.ink}"
    minHeight: "64px"
  app-button-decision-no:
    backgroundColor: "{colors.warning-surface}"
    borderColor: "{colors.warning-fill}"
    textColor: "{colors.ink}"
    minHeight: "64px"
  icon-button:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    size: "44px"
  surface-card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.xl}"
  stacked-paper-card:
    backSecondary: "{colors.paper-burn}"
    backPrimary: "{colors.canvas}"
    frontSurface: "{colors.surface}"
  state-card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.xl}"
  deck-summary-card:
    backgroundColor: "deck theme surface"
    borderColor: "deck theme border"
    rounded: "{rounded.xl}"
  review-action-card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.hairline}"
    rounded: "{rounded.xl}"
  segmented-progress:
    activeFill: "{colors.ember}"
    idleFill: "{colors.singed}"
    height: "8px"
  prompt-intro-block:
    titleRole: "{typography.prompt-title}"
    compactTitleRole: "{typography.prompt-title-compact}"
    divider: "{colors.hairline}"
    bodyPaddingTop: "{spacing.md}"
---

# Design System: Gap Assessment

## Source of truth

`GapAssessment/src/theme/tokens.ts` is the source of truth for production token values.

`GapAssessment/src/theme/deckThemes.ts` is the source of truth for production deck identity themes.

This document, `DESIGN.json`, and `docs/design-system.html` describe the system and examples built from those code sources. If a token value changes in code, update the docs to match rather than preserving older language.

## 1. Overview

Gap Assessment is a finite diagnostic tool for designers reviewing resume, portfolio, and LinkedIn materials. The interface should feel warm, direct, and operational. It is not a coaching surface, not a portfolio builder, and not an AI assistant shell.

The visual system is paper-led:

- pale canvas background
- quiet bordered surfaces
- one sans family
- restrained motion
- deck-specific tints for curriculum, portfolio, and LinkedIn
- semantic success and warning fills only when the state earns them

The app should feel like a compact review instrument that helps users decide what to fix next.

## 2. Production tokens

The current production palette is the warm paper system implemented in `tokens.ts`:

- structural ink: `#2A231E`
- canvas: `#FAF3EA`
- surface: `#FFFDF8`
- paper burn: `#F4EEE7`
- paper singed: `#EDE5DA`
- hairline: `#E4DAD0`
- ember accent: `#93AD8F`
- success surface: `#DDE8D8`
- warning surface: `#F1E5D6`
- warning fill: `#B6926E`

Deck identity is centralized and must never be redefined locally:

- `curriculo`: surface `#F8E8DB`, muted `#F1D8C2`, border `#D8B594`, accent `#986245`
- `portfolio`: surface `#E5EBDD`, muted `#D7E1CF`, border `#B7C2AE`, accent `#6E806A`
- `linkedin`: surface `#E2E9F1`, muted `#D2DCE7`, border `#B0BEC9`, accent `#627487`

## 3. Typography

Use Work Sans throughout the product.

- screen header title: 32/38 semi-bold
- prompt title: 24/30 semi-bold
- compact prompt title: 20/26
- body: 14/22 regular
- label: 13/18 semi-bold

Prompt intro blocks have a fixed structure:

- title
- divider
- body copy with 12px top padding

Do not invent alternate prompt-title spacing in production screens.

## 4. Shared production vocabulary

Production screens should compose the named shared components under `GapAssessment/src/components/ui`.

### Buttons

- `primary`: forward action, retry, continue
- `secondary`: back, cancel, return, neutral action
- `warning`: destructive or needs-attention confirmation
- `decisionYes`: binary completed response
- `decisionNo`: binary needs-work response
- `icon`: compact navigation or menu action

Every production action should map to one of those roles. New visual button variants require a named product role first.

### Cards and surfaces

- `SurfaceCard`: neutral bordered paper container
- `StackedPaperCard`: shared layered diagnostic shell
- `StateCard`: empty, error, no-focus, or recovery state surface
- `DiagnosticPromptCard`: prompt content block for Card and Onboarding
- `DeckSummaryCard`: home deck summary pressable shell
- `ReviewActionCard`: shared review and focus card surface role

### Progress and headers

- `SegmentedProgress`: shared segmented completion bar
- `PromptIntroBlock`: title + divider + body spacing contract
- `ScreenHeader`: centered production header with optional icon action and secondary body copy

## 5. Screen guidance

### Home and Card

Home and Card must obtain deck tinting from `deckThemes.ts`.

Home deck summaries use `DeckSummaryCard`.

Card uses:

- `ScreenHeader`
- `SegmentedProgress`
- `StackedPaperCard`
- `DiagnosticPromptCard`
- decision buttons from `AppButton`

### Onboarding

Onboarding reuses the diagnostic shell:

- `SegmentedProgress`
- `StackedPaperCard`
- `DiagnosticPromptCard`
- `AppButton`

Step-specific layouts may stay local, but stacked-paper styling and button skins should not be recreated in the screen.

### Review

Review uses:

- `ScreenHeader`
- `IconButton`
- `AppButton`
- `StateCard`
- `ReviewChecklistAccordionItem` as the production review action row pattern

The selected production review layout remains the checklist accordion.

The selected production review expand motion remains the swipe accordion used by `ReviewScreen`.

### Entry Ritual

Entry Ritual keeps its ritual-specific reveal, lock, reminder, and completion behavior local.

It should still reuse shared production primitives when they match:

- deck theme lookup from `deckThemes.ts`
- shared stacked paper shell
- shared state cards
- shared button roles
- shared review action card role for focus cards where applicable

## 6. Preview routes and experiments

Preview routes exist for development comparison, not to expand the production vocabulary.

- production review layout: checklist accordion
- production review motion: swipe accordion
- any other preview variant must be labeled as an experiment

Experiments may stay in preview routes when they are still useful for implementation decisions. They must not imply that production supports every visible option.

## 7. Rules

- Prefer borders, paper layers, and deck tints before adding heavier effects.
- Use deck accents to signal identity, not semantic answer state.
- Use semantic success and warning surfaces for answers and recovery actions.
- Keep copy short, diagnostic, and concrete.
- Preserve reduced motion handling on every animated screen.

## 8. Do and do not

### Do

- use the shared component vocabulary in production screens
- keep `tokens.ts` and `deckThemes.ts` authoritative
- keep review as a scrolling tactical surface, not fixed chrome
- keep the app warm and tactile without decorative flourish

### Do not

- reintroduce stale legacy framing language
- create screen-local deck theme maps in production files
- add new production button or card variants without naming and documenting the role
- present preview experiments as production-supported patterns
