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

## Source Truth

- Prod tokens: `GapAssessment/src/theme/tokens.ts`
- Prod deck themes: `GapAssessment/src/theme/deckThemes.ts`
- Docs mirror code: `DESIGN.md`, `DESIGN.json`, `docs/design-system.html`
- If code token changes, update docs to match

## Design Intent

- Warm paper diagnostic for resume, portfolio, and LinkedIn review
- Not coaching surface
- Not portfolio builder
- Not AI assistant shell
- Feel warm, direct, operational, compact, fix-next oriented

## Visual System

- Pale canvas background
- Quiet bordered surfaces
- One font family: Work Sans
- Restrained motion
- Deck-specific tints
- Success and warning fills only when state earns them

## Core Tokens

- Ink: `#2A231E`
- Canvas: `#FAF3EA`
- Surface: `#FFFDF8`
- Paper burn: `#F4EEE7`
- Paper singed: `#EDE5DA`
- Hairline: `#E4DAD0`
- Ember: `#93AD8F`
- Success surface: `#DDE8D8`
- Warning surface: `#F1E5D6`
- Warning fill: `#B6926E`

## Deck Themes

- `curriculo`: surface `#F8E8DB`, muted `#F1D8C2`, border `#D8B594`, accent `#986245`
- `portfolio`: surface `#E5EBDD`, muted `#D7E1CF`, border `#B7C2AE`, accent `#6E806A`
- `linkedin`: surface `#E2E9F1`, muted `#D2DCE7`, border `#B0BEC9`, accent `#627487`
- Never redefine deck themes locally

## Typography

- Work Sans everywhere
- Screen header title: `32/38` semibold
- Prompt title: `24/30` semibold
- Compact prompt title: `20/26`
- Body: `14/22` regular
- Label: `13/18` semibold
- Prompt intro block = title -> divider -> body with `12px` top padding
- Do not invent alternate prompt-title spacing in production screens

## Shared Production Vocabulary

- Buttons:
  - `primary`: forward, retry, continue
  - `secondary`: back, cancel, return, neutral
  - `warning`: destructive or needs-attention confirmation
  - `decisionYes`: binary completed response
  - `decisionNo`: binary needs-work response
  - `icon`: compact navigation or menu action
- New visual button variant needs named product role first
- Cards and surfaces:
  - `SurfaceCard`
  - `StackedPaperCard`
  - `StateCard`
  - `DiagnosticPromptCard`
  - `DeckSummaryCard`
  - `ReviewActionCard`
- Progress and headers:
  - `SegmentedProgress`
  - `PromptIntroBlock`
  - `ScreenHeader`

## Screen Rules

- Home and Card get deck tint from `deckThemes.ts`
- Home deck summaries use `DeckSummaryCard`
- Card uses `ScreenHeader`, `SegmentedProgress`, `StackedPaperCard`, `DiagnosticPromptCard`, decision `AppButton`s
- Onboarding reuses same diagnostic shell; do not recreate stacked-paper styling or button skins locally
- Review uses `ScreenHeader`, `IconButton`, `AppButton`, `StateCard`, `ReviewChecklistAccordionItem`
- Production review layout = checklist accordion
- Production review expand motion = swipe accordion used by `ReviewScreen`
- Entry Ritual keeps reveal, lock, reminder, and completion behavior local but should reuse shared primitives where they fit

## Preview and Experiments

- Preview routes exist for development comparison only
- They do not expand production vocabulary
- Production review layout = checklist accordion
- Production review motion = swipe accordion
- Any other preview variant must be labeled experiment
- Experiments may remain in preview routes but must not imply production support

## Rules

- Prefer borders, paper layers, and deck tints before heavier effects
- Use deck accents for identity, not semantic answer state
- Use semantic success and warning surfaces for answers and recovery actions
- Keep copy short, diagnostic, and concrete
- Preserve reduced motion handling on every animated screen

## Do

- Use shared component vocabulary in production screens
- Keep `tokens.ts` and `deckThemes.ts` authoritative
- Keep review a scrolling tactical surface
- Keep app warm and tactile 

## Do Not

- Reintroduce stale legacy framing language
- Create screen-local deck theme maps in production files
- Add new production button or card variants without naming and documenting the role
- Present preview experiments as production-supported patterns
