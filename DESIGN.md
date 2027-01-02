---
name: MAGI Decks
description: Warm paper diagnostic interface for job-search material reviews
sourceOfTruth: GapAssessment/src/theme/tokens.ts
colors:
  ink: "#171411"
  curriculo-surface: "#EEBC4C"
  curriculo-surface-muted: "#D9A232"
  curriculo-border: "#A87F22"
  curriculo-accent: "#7A5A06"
  curriculo-on-surface: "#3D2E05"
  portfolio-surface: "#F4A6C8"
  portfolio-surface-muted: "#E385B0"
  portfolio-border: "#C57B9C"
  portfolio-accent: "#8E4969"
  portfolio-on-surface: "#3A1A29"
  linkedin-surface: "#096B97"
  linkedin-surface-muted: "#07587B"
  linkedin-border: "#3B93BC"
  linkedin-accent: "#096B97"
  linkedin-on-surface: "#FBF8F1"
  ash: "#9A8D82"
  ash-cool: "#A99D93"
  singed: "#D9CCB0"
  paper-burn: "#EFE4CD"
  paper-singed: "#E4D8BE"
  ritual-pause: "#FBF8F1"
  inverse-text: "#FBF8F1"
  dark-surface: "#302722"
  heavy-rule: "#332A24"
  warning-surface: "#F8E1D3"
  warning-shade: "#EBC9B3"
  warning-fill: "#8A3F1C"
  canvas: "#FBF8F1"
  canvas-shade: "#E4D8BE"
  surface: "#FFFDF8"
  surface-shade: "#EFE4CD"
  paper-card: "#EFE4CD"
  paper-card-shade: "#CFC0A0"
  button-fill: "#D9CCB0"
  button-fill-shade: "#BFAF8A"
  neutral-fill: "#E4D8BE"
  neutral-edge: "#CFC0A0"
  neutral-line: "#8F8168"
  highlight-on-blue: "#3B93BC"
  text-muted: "#50473A"
  text-secondary: "#50473A"
  body-slate: "#50473A"
  hairline: "#D9CCB0"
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
  prompt: "16px"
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
    backgroundColor: "{colors.button-fill}"
    toneColor: "{colors.button-fill-shade}"
    borderColor: "{colors.ink}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    minHeight: "48px"
  app-button-secondary:
    backgroundColor: "{colors.paper-card}"
    toneColor: "{colors.paper-card-shade}"
    borderColor: "{colors.ink}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    minHeight: "48px"
  app-button-warning:
    backgroundColor: "{colors.warning-surface}"
    toneColor: "{colors.warning-shade}"
    borderColor: "{colors.ink}"
    textColor: "{colors.warning-fill}"
    rounded: "{rounded.xl}"
    minHeight: "48px"
  app-button-decision-yes:
    backgroundColor: "{colors.canvas}"
    toneColor: "{colors.canvas-shade}"
    borderColor: "{colors.ink}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    minHeight: "64px"
  app-button-decision-no:
    backgroundColor: "{colors.button-fill}"
    toneColor: "{colors.button-fill-shade}"
    borderColor: "{colors.ink}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    minHeight: "64px"
  app-button-deck:
    backgroundColor: "deck theme surface"
    toneColor: "deck theme surface muted"
    borderColor: "{colors.ink}"
    textColor: "deck theme title"
    minHeight: "48px"
  icon-button:
    backgroundColor: "{colors.paper-card}"
    borderColor: "{colors.ink}"
    size: "44px"
  surface-card:
    backgroundColor: "{colors.surface}"
    toneColor: "{colors.surface-shade}"
    borderColor: "{colors.ink}"
    rounded: "{rounded.soft-card}"
  stacked-paper-card:
    backPrimary: "{colors.paper-card}"
    frontSurface: "{colors.surface}"
    borderColor: "{colors.ink}"
    rounded: "{rounded.prompt}"
  state-card:
    backgroundColor: "{colors.paper-card}"
    toneColor: "{colors.paper-card-shade}"
    borderColor: "{colors.ink}"
    rounded: "{rounded.soft-card}"
  deck-summary-card:
    backgroundColor: "deck theme surface"
    toneColor: "deck theme surface muted"
    borderColor: "{colors.ink}"
    rounded: "{rounded.soft-card}"
  review-action-card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.ink}"
    rounded: "{rounded.prompt}"
  segmented-progress:
    activeFill: "{colors.ink}"
    idleFill: "{colors.paper-card}"
    borderColor: "{colors.ink}"
    height: "8px"
  prompt-intro-block:
    titleRole: "{typography.prompt-title}"
    compactTitleRole: "{typography.prompt-title-compact}"
    divider: "{colors.hairline}"
    bodyPaddingTop: "{spacing.md}"
---

# Design System: MAGI Decks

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

- Flat cream canvas, no background gradients
- Ink outlines and filled deck colors
- One font family: Work Sans
- Restrained motion

## Relief

Source: `GapAssessment/src/theme/relief.ts` and `components/ui/ReliefTone.tsx`.

- Applies to cards, text buttons and the selected tab
- Outline 2.5 in ink, ink base 3 below, second tone 7 at the bottom and 3 on the right, hard shadow 4/7 in ink at 16%, no blur
- Pressed: face moves down 3 and covers the base
- Flat, no base: icon buttons, arrows, tab track, badges, progress bars
- Question card: fixed 330, title 24/30, body 15/22, never shrinks

## Core Tokens

- Ink: `#171411`
- Canvas: `#FBF8F1`
- Surface: `#FFFDF8`
- Paper card: `#EFE4CD`
- Button fill: `#D9CCB0`
- Hairline: `#D9CCB0`
- Warning surface: `#F8E1D3`
- Warning text: `#8A3F1C`

## Deck Themes

- `curriculo`: surface `#EEBC4C`, muted `#D9A232`, border `#A87F22`, accent `#7A5A06`, on surface `#3D2E05`
- `portfolio`: surface `#F4A6C8`, muted `#E385B0`, border `#C57B9C`, accent `#8E4969`, on surface `#3A1A29`
- `linkedin`: surface `#096B97`, muted `#07587B`, border `#3B93BC`, accent `#096B97`, on surface `#FBF8F1`
- Never redefine deck themes locally

## Typography

- Work Sans everywhere
- Screen header title: `32/38` semibold
- Prompt title: `24/30` semibold
- Compact prompt title: `20/26`
- Button label: `15` bold, `16` on decision buttons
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
  - `deck`: action that leads into a deck, filled with that deck's color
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
- Focus Lens keeps reveal, lock, reminder, and completion behavior local but should reuse shared primitives where they fit

## Preview and Experiments

- Preview routes exist for development comparison only
- They do not expand production vocabulary
- Production review layout = checklist accordion
- Production review motion = swipe accordion
- Any other preview variant must be labeled experiment
- Experiments may remain in preview routes but must not imply production support

## Rules

- Depth comes from the relief only: no blurred shadows or elevation
- Use deck accents for identity, not semantic answer state
- Use the warning surface only for destructive actions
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
